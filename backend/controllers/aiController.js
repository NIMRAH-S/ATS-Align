import AIHistory from '../../models/AIHistory.js';
import User from '../../models/User.js';
import Resume from '../../models/Resume.js';
import { GoogleGenAI } from '@google/genai';

const isQuotaError = (err) => {
  try {
    const msg = (err && (err.message || err.toString() || '')) + '';
    if (err && err.code === 429) return true;
    if (err && err.response && err.response.data && err.response.data.status === 'RESOURCE_EXHAUSTED') return true;
    if (/quota|rate limit|RESOURCE_EXHAUSTED|exceeded/i.test(msg)) return true;
  } catch (e) {}
  return false;
};

const isAuthError = (err) => {
  try {
    const msg = (err && (err.message || err.toString() || '')) + '';
    if (err && err.code === 400) return /API key not valid|API key/i.test(msg);
    if (err && err.response && err.response.data && err.response.data.error && /API key not valid/i.test(err.response.data.error.message || '')) return true;
    if (/API key not valid|Invalid API key|AUTH/i.test(msg)) return true;
  } catch (e) {}
  return false;
};

// @desc    Save AI history
// @route   POST /api/ai/history
// @access  Private
export const saveAIHistory = async (req, res) => {
  try {
    const { section, originalText, suggestedText } = req.body;
    
    if (!section || !originalText || !suggestedText) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.plan === 'free') {
      const now = new Date();
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthlyUsage = await AIHistory.countDocuments({
        userId: req.user.id,
        createdAt: { $gte: monthAgo },
      });

      if (monthlyUsage >= 10) {
        return res.status(403).json({ message: 'Free plan allows 10 AI suggestions per month. Upgrade to Pro for unlimited usage.' });
      }
    }

    const history = await AIHistory.create({
      userId: req.user.id,
      section,
      originalText,
      suggestedText
    });
    
    res.status(201).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user AI history
// @route   GET /api/ai/history
// @access  Private
export const getAIHistory = async (req, res) => {
  try {
    const history = await AIHistory.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate Cover Letter
// @route   POST /api/ai/cover-letter
// @access  Private
export const generateCoverLetter = async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: 'Missing resumeId or jobDescription' });
    }

    const resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: 'Gemini API key is not configured on the server.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const resumeContext = `
      Name: ${resume.personalInfo?.name || ''}
      Email: ${resume.personalInfo?.email || ''}
      Phone: ${resume.personalInfo?.phone || ''}
      Summary: ${resume.summary || ''}
      Experience: ${resume.experience?.map(e => `${e.role} at ${e.company} (${e.duration}): ${e.description}`).join('\n') || ''}
      Skills: ${resume.skills?.join(', ') || ''}
    `;

    const prompt = `You are an expert career coach and executive recruiter. Write a highly professional, compelling, and tailored cover letter based on the applicant's resume and the job description provided below. 

The cover letter should:
1. Have a professional greeting.
2. An engaging opening statement expressing interest in the role.
3. 2-3 body paragraphs highlighting the most relevant skills and experiences from the resume that match the job description.
4. A strong closing statement with a call to action.
5. Do not include placeholder brackets like [Your Name], use the actual details from the resume.

Applicant's Resume Context:
${resumeContext}

Job Description:
${jobDescription}

Output ONLY the text of the cover letter.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt
    });

    res.json({ coverLetter: response.text });
  } catch (error) {
    console.error('Cover letter generation error:', error);
    if (isQuotaError(error)) {
      const retryAfter = error.response?.headers?.['retry-after'] || null;
      if (retryAfter) res.set('Retry-After', String(retryAfter));
      return res.status(503).json({ message: 'AI quota exhausted. Please try again later.' });
    }
    if (isAuthError(error)) {
      return res.status(500).json({ message: 'AI service authentication failed. Check GEMINI_API_KEY and billing.' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate ATS Match Score
// @route   POST /api/ai/ats-score
// @access  Private
export const generateATSScore = async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: 'Missing resumeId or jobDescription' });
    }

    const resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: 'Gemini API key is not configured on the server.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const resumeContext = `
      Summary: ${resume.summary || ''}
      Experience: ${resume.experience?.map(e => `${e.role} at ${e.company}: ${e.description}`).join('\n') || ''}
      Skills: ${resume.skills?.join(', ') || ''}
      Education: ${resume.education?.map(e => `${e.degree} in ${e.institution}`).join('\n') || ''}
    `;

    const prompt = `You are an Applicant Tracking System (ATS) expert. Compare the provided Resume Context against the Job Description.

Return a JSON object strictly in this format:
{
  "score": <number between 0 and 100 representing the match percentage>,
  "missingKeywords": [<array of 3 to 5 critical skills or keywords from the JD that are missing or weak in the resume>],
  "feedback": "<1-2 sentences of actionable advice to improve the match>"
}

Applicant's Resume Context:
${resumeContext}

Job Description:
${jobDescription}

Output ONLY the raw JSON object, without markdown formatting like \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt
    });

    let result;
    try {
      result = JSON.parse(response.text.replace(/```json\n?|```/g, '').trim());
    } catch (e) {
      console.error('Failed to parse Gemini ATS JSON response:', response.text);
      throw new Error('Invalid JSON response from AI');
    }

    res.json(result);
  } catch (error) {
    console.error('ATS score generation error:', error);
    if (isQuotaError(error)) {
      const retryAfter = error.response?.headers?.['retry-after'] || null;
      if (retryAfter) res.set('Retry-After', String(retryAfter));
      return res.status(503).json({ message: 'AI quota exhausted. Please try again later.' });
    }
    if (isAuthError(error)) {
      return res.status(500).json({ message: 'AI service authentication failed. Check GEMINI_API_KEY and billing.' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Tailor Resume to Job Description
// @route   POST /api/ai/tailor-resume
// @access  Private
export const tailorResume = async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: 'Missing resumeId or jobDescription' });
    }

    const resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: 'Gemini API key is not configured on the server.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `You are an expert resume writer. I am going to give you my current resume summary and experience, along with a target job description. 
Please rewrite my summary and my experience bullet points to better highlight my relevant skills that match the job description, while remaining completely truthful to my original experience.

Return a JSON object strictly in this format:
{
  "summary": "<tailored summary paragraph>",
  "experience": [
    {
      "company": "<original company>",
      "role": "<original role>",
      "duration": "<original duration>",
      "description": "<rewritten tailored bullet points>"
    }
  ]
}

Applicant's Current Summary:
${resume.summary || 'None'}

Applicant's Current Experience:
${JSON.stringify(resume.experience, null, 2)}

Target Job Description:
${jobDescription}

Output ONLY the raw JSON object, without markdown formatting like \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt
    });

    let result;
    try {
      result = JSON.parse(response.text.replace(/```json\n?|```/g, '').trim());
    } catch (e) {
      console.error('Failed to parse Gemini Tailor JSON response:', response.text);
      throw new Error('Invalid JSON response from AI');
    }

    res.json(result);
  } catch (error) {
    console.error('Tailor resume generation error:', error);
    if (isQuotaError(error)) {
      const retryAfter = error.response?.headers?.['retry-after'] || null;
      if (retryAfter) res.set('Retry-After', String(retryAfter));
      return res.status(503).json({ message: 'AI quota exhausted. Please try again later.' });
    }
    if (isAuthError(error)) {
      return res.status(500).json({ message: 'AI service authentication failed. Check GEMINI_API_KEY and billing.' });
    }
    res.status(500).json({ message: error.message });
  }
};
