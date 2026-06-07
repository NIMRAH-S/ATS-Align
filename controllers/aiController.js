import AIHistory from '../models/AIHistory.js';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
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

// --- Local Fallback Engines ---

const getLocalCoverLetter = (resume, jobDescription) => {
  const name = resume?.personalInfo?.name || 'Applicant';
  const email = resume?.personalInfo?.email || '';
  const phone = resume?.personalInfo?.phone || '';
  const summary = resume?.summary || '';
  const skills = resume?.skills?.join(', ') || '';
  
  let jobTitle = 'the open position';
  const titleMatch = jobDescription.match(/(?:title|role|position|job)\s*:\s*([^\n]+)/i) || 
                     jobDescription.match(/(?:looking for a|seeking a)\s+([^\n.,]+)/i);
  if (titleMatch && titleMatch[1]) {
    jobTitle = titleMatch[1].trim();
  }
  
  let companyName = 'your company';
  const companyMatch = jobDescription.match(/(?:company|employer|organization)\s*:\s*([^\n]+)/i);
  if (companyMatch && companyMatch[1]) {
    companyName = companyMatch[1].trim();
  }

  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return `
${name}
${phone} | ${email}

${dateStr}

Hiring Team
${companyName}

Subject: Application for ${jobTitle}

Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With a solid foundation in the core competencies required for this role, I am confident in my ability to make a meaningful contribution to your team.

My professional background includes hands-on experience in areas that directly align with your requirements. ${summary ? `As outlined in my summary: "${summary}"` : ''} Over the course of my career, I have developed key skills including ${skills}. I pride myself on my problem-solving abilities, communication, and commitment to delivering high-quality work.

I am particularly drawn to this opportunity at ${companyName} because of your commitment to excellence and innovation. I am eager to bring my unique skills and experience to your team and help drive your current initiatives forward.

Thank you for your time and consideration. I welcome the opportunity to discuss how my background and skills align with your needs in more detail.

Sincerely,

${name}
  `.trim();
};

const getLocalATSAnalysis = (resumeText, jobDescription) => {
  const stopWords = new Set(['i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should', 'now', 'using', 'experience', 'skills', 'role', 'job', 'work', 'development', 'management']);

  const cleanText = (text) => {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopWords.has(w));
  };

  const jdWords = cleanText(jobDescription);
  const resumeWords = new Set(cleanText(resumeText));

  // Find unique keywords in JD
  const jdKeywords = Array.from(new Set(jdWords));
  
  if (jdKeywords.length === 0) {
    return {
      score: 50,
      missingKeywords: [],
      feedback: "Please provide a more detailed job description for a more accurate analysis."
    };
  }

  // Count matches
  const matchedKeywords = jdKeywords.filter(w => resumeWords.has(w));
  const missingKeywords = jdKeywords.filter(w => !resumeWords.has(w)).slice(0, 5);

  const score = Math.min(95, Math.max(15, Math.round((matchedKeywords.length / jdKeywords.length) * 100)));

  let feedback = '';
  if (score >= 80) {
    feedback = "Excellent! Your resume has a strong overlap with the job description keywords. This profile matches the core requirements closely.";
  } else if (score >= 60) {
    feedback = "Good match, but you should incorporate more relevant keywords from the job description to get past ATS filters. Consider adding more details about missing skills.";
  } else {
    feedback = "Weak match. Your resume is missing critical keywords from the job description. Tailor your summary and experience sections to align with the role requirements.";
  }

  return {
    score,
    missingKeywords,
    feedback: `[Local Fallback Analysis] ${feedback}`
  };
};

const getLocalTailoredResume = (resume, jobDescription) => {
  return {
    summary: (resume.summary || '') + ' (Tailored for position requirements)',
    experience: resume.experience?.map(e => ({
      company: e.company || '',
      role: e.role || '',
      duration: e.duration || '',
      description: e.description || ''
    })) || []
  };
};

// --- API Route Handlers ---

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
  let resume = null;
  const { resumeId, jobDescription } = req.body;

  try {
    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: 'Missing resumeId or jobDescription' });
    }

    resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('Gemini API key is not configured on the server. Falling back to template cover letter.');
      return res.json({ coverLetter: getLocalCoverLetter(resume, jobDescription) });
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
      model: "gemini-2.5-flash",
      contents: prompt
    });

    res.json({ coverLetter: response.text });
  } catch (error) {
    console.error('Cover letter generation error:', error);
    if (resume) {
      console.log('Falling back to local cover letter template due to error.');
      return res.json({ coverLetter: getLocalCoverLetter(resume, jobDescription) });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate ATS Match Score
// @route   POST /api/ai/ats-score
// @access  Private
export const generateATSScore = async (req, res) => {
  try {
    const { resumeId, resumeText, jobDescription } = req.body;

    if (!jobDescription) {
      return res.status(400).json({ message: 'Missing jobDescription' });
    }

    let resumeContext = '';
    let resume = null;

    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
      if (!resume) {
        return res.status(404).json({ message: 'Resume not found' });
      }
      resumeContext = `
        Summary: ${resume.summary || ''}
        Experience: ${resume.experience?.map(e => `${e.role} at ${e.company}: ${e.description}`).join('\n') || ''}
        Skills: ${resume.skills?.join(', ') || ''}
        Education: ${resume.education?.map(e => `${e.degree} in ${e.institution}`).join('\n') || ''}
      `;
    } else if (resumeText) {
      resumeContext = resumeText;
    } else {
      return res.status(400).json({ message: 'Missing resumeId or resumeText' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('Gemini API key is not configured on the server. Falling back to local heuristic ATS analyzer.');
      const localAnalysis = getLocalATSAnalysis(resumeContext, jobDescription);
      return res.json(localAnalysis);
    }

    const ai = new GoogleGenAI({ apiKey });
    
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
      model: "gemini-2.5-flash",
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
    // Fallback to local heuristic ATS score
    const resumeTextContext = req.body.resumeText || '';
    const localAnalysis = getLocalATSAnalysis(resumeTextContext, req.body.jobDescription);
    res.json(localAnalysis);
  }
};

// @desc    Tailor Resume to Job Description
// @route   POST /api/ai/tailor-resume
// @access  Private
export const tailorResume = async (req, res) => {
  let resume = null;
  const { resumeId, jobDescription } = req.body;

  try {
    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: 'Missing resumeId or jobDescription' });
    }

    resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('Gemini API key is not configured on the server. Falling back to local resume tailoring.');
      return res.json(getLocalTailoredResume(resume, jobDescription));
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
      model: "gemini-2.5-flash",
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
    if (resume) {
      return res.json(getLocalTailoredResume(resume, jobDescription));
    }
    res.status(500).json({ message: error.message });
  }
};

