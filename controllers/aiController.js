import AIHistory from '../models/AIHistory.js';
import User from '../models/User.js';
import Resume from '../models/Resume.js';
import { GoogleGenAI } from '@google/genai';

const isQuotaError = (err) => {
  try {
    const msg = (err && (err.message || err.toString() || '')) + '';
    if (err && err.code === 429) return true;
    if (/quota|rate limit|RESOURCE_EXHAUSTED|exceeded/i.test(msg)) return true;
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
  if (titleMatch?.[1]) jobTitle = titleMatch[1].trim();
  let companyName = 'your company';
  const companyMatch = jobDescription.match(/(?:company|employer|organization)\s*:\s*([^\n]+)/i);
  if (companyMatch?.[1]) companyName = companyMatch[1].trim();
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  return `${name}\n${phone} | ${email}\n\n${dateStr}\n\nHiring Team\n${companyName}\n\nSubject: Application for ${jobTitle}\n\nDear Hiring Manager,\n\nI am writing to express my strong interest in the ${jobTitle} position at ${companyName}. ${summary ? `As outlined in my background: "${summary}"` : ''} I have developed key skills including ${skills}.\n\nThank you for your time and consideration.\n\nSincerely,\n${name}`.trim();
};

const getLocalATSAnalysis = (resumeText, jobDescription) => {
  const stopWords = new Set(['i','me','my','we','our','you','your','he','him','his','she','her','it','its','they','them','what','which','who','this','that','these','those','am','is','are','was','were','be','been','being','have','has','had','do','does','did','a','an','the','and','but','if','or','as','of','at','by','for','with','to','from','in','on','not','can','will','just','should','using','experience','skills','role','job','work','development','management']);
  const cleanText = (text) => text.toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
  const jdWords = cleanText(jobDescription);
  const resumeWords = new Set(cleanText(resumeText));
  const jdKeywords = Array.from(new Set(jdWords));
  if (jdKeywords.length === 0) return { score: 50, missingKeywords: [], feedback: "Please provide a more detailed job description." };
  const matchedKeywords = jdKeywords.filter(w => resumeWords.has(w));
  const missingKeywords = jdKeywords.filter(w => !resumeWords.has(w)).slice(0, 5);
  const score = Math.min(95, Math.max(15, Math.round((matchedKeywords.length / jdKeywords.length) * 100)));
  let feedback = score >= 80 ? "Excellent match with the job description." : score >= 60 ? "Good match, but consider adding more relevant keywords." : "Weak match. Tailor your summary and experience to the role.";
  return { score, missingKeywords, feedback: `[Local Analysis] ${feedback}` };
};

const getLocalTailoredResume = (resume, jobDescription) => ({
  summary: (resume.summary || '') + ' (Tailored for position requirements)',
  experience: resume.experience?.map(e => ({ company: e.company || '', role: e.role || '', duration: e.duration || '', description: e.description || '' })) || []
});

// @desc    Save AI history
// @route   POST /api/ai/history
// @access  Private
export const saveAIHistory = async (req, res) => {
  try {
    const { section, originalText, suggestedText } = req.body;
    if (!section || !originalText || !suggestedText) return res.status(400).json({ message: 'Missing required fields' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.plan === 'free') {
      const now = new Date();
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthlyUsage = await AIHistory.countDocuments({ userId: req.user.id, createdAt: { $gte: monthAgo } });
      if (monthlyUsage >= 10) return res.status(403).json({ message: 'Free plan allows 10 AI suggestions per month. Upgrade to Pro for unlimited usage.' });
    }

    const history = await AIHistory.create({ userId: req.user.id, section, originalText, suggestedText });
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

// @desc    Improve text with AI (called from frontend AIAssistant component)
// @route   POST /api/ai/improve-text
// @access  Private
export const improveText = async (req, res) => {
  try {
    const { sectionName, currentText } = req.body;
    if (!sectionName || !currentText) return res.status(400).json({ message: 'Missing sectionName or currentText' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ message: 'Gemini API key is not configured on the server.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a professional resume coach. Improve the following text for the "${sectionName}" section of a resume to be more impactful, ATS-friendly, and professional. Only return the improved text, without formatting or conversational filler.\n\nOriginal text:\n${currentText}`;

    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
    res.json({ improvedText: response.text?.trim() || '' });
  } catch (error) {
    console.error('Improve text error:', error);
    res.status(500).json({ message: error.message || 'Failed to improve text' });
  }
};

// @desc    Generate Cover Letter
// @route   POST /api/ai/cover-letter
// @access  Private
export const generateCoverLetter = async (req, res) => {
  let resume = null;
  const { resumeId, jobDescription } = req.body;
  try {
    if (!resumeId || !jobDescription) return res.status(400).json({ message: 'Missing resumeId or jobDescription' });
    resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.json({ coverLetter: getLocalCoverLetter(resume, jobDescription) });

    const ai = new GoogleGenAI({ apiKey });
    const resumeContext = `Name: ${resume.personalInfo?.name || ''}\nEmail: ${resume.personalInfo?.email || ''}\nPhone: ${resume.personalInfo?.phone || ''}\nSummary: ${resume.summary || ''}\nExperience: ${resume.experience?.map(e => `${e.role} at ${e.company} (${e.duration}): ${e.description}`).join('\n') || ''}\nSkills: ${resume.skills?.join(', ') || ''}`;
    const prompt = `You are an expert career coach. Write a professional, compelling, tailored cover letter based on the applicant's resume and job description. Use actual details from the resume — no placeholder brackets.\n\nApplicant Resume:\n${resumeContext}\n\nJob Description:\n${jobDescription}\n\nOutput ONLY the cover letter text.`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
    res.json({ coverLetter: response.text });
  } catch (error) {
    console.error('Cover letter error:', error);
    if (resume) return res.json({ coverLetter: getLocalCoverLetter(resume, jobDescription) });
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate ATS Match Score
// @route   POST /api/ai/ats-score
// @access  Private
export const generateATSScore = async (req, res) => {
  try {
    const { resumeId, resumeText, jobDescription } = req.body;
    if (!jobDescription) return res.status(400).json({ message: 'Missing jobDescription' });

    let resumeContext = '';
    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
      if (!resume) return res.status(404).json({ message: 'Resume not found' });
      resumeContext = `Summary: ${resume.summary || ''}\nExperience: ${resume.experience?.map(e => `${e.role} at ${e.company}: ${e.description}`).join('\n') || ''}\nSkills: ${resume.skills?.join(', ') || ''}\nEducation: ${resume.education?.map(e => `${e.degree} in ${e.institution}`).join('\n') || ''}`;
    } else if (resumeText) {
      resumeContext = resumeText;
    } else {
      return res.status(400).json({ message: 'Missing resumeId or resumeText' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.json(getLocalATSAnalysis(resumeContext, jobDescription));

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an ATS expert. Compare the Resume Context against the Job Description.\n\nReturn ONLY a JSON object in this exact format:\n{\n  "score": <number 0-100>,\n  "missingKeywords": [<3-5 critical missing keywords>],\n  "feedback": "<1-2 sentences of actionable advice>"\n}\n\nResume:\n${resumeContext}\n\nJob Description:\n${jobDescription}\n\nOutput ONLY raw JSON, no markdown.`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });

    let result;
    try {
      result = JSON.parse(response.text.replace(/```json\n?|```/g, '').trim());
    } catch (e) {
      throw new Error('Invalid JSON response from AI');
    }
    res.json(result);
  } catch (error) {
    console.error('ATS score error:', error);
    const resumeTextContext = req.body.resumeText || '';
    res.json(getLocalATSAnalysis(resumeTextContext, req.body.jobDescription));
  }
};

// @desc    Tailor Resume to Job Description
// @route   POST /api/ai/tailor-resume
// @access  Private
export const tailorResume = async (req, res) => {
  let resume = null;
  const { resumeId, jobDescription } = req.body;
  try {
    if (!resumeId || !jobDescription) return res.status(400).json({ message: 'Missing resumeId or jobDescription' });
    resume = await Resume.findOne({ _id: resumeId, userId: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.json(getLocalTailoredResume(resume, jobDescription));

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an expert resume writer. Rewrite the summary and experience to better match the job description, while remaining truthful.\n\nReturn ONLY a JSON object:\n{\n  "summary": "<tailored summary>",\n  "experience": [{"company": "", "role": "", "duration": "", "description": ""}]\n}\n\nCurrent Summary:\n${resume.summary || 'None'}\n\nCurrent Experience:\n${JSON.stringify(resume.experience, null, 2)}\n\nJob Description:\n${jobDescription}\n\nOutput ONLY raw JSON, no markdown.`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });

    let result;
    try {
      result = JSON.parse(response.text.replace(/```json\n?|```/g, '').trim());
    } catch (e) {
      throw new Error('Invalid JSON response from AI');
    }
    res.json(result);
  } catch (error) {
    console.error('Tailor resume error:', error);
    if (resume) return res.json(getLocalTailoredResume(resume, jobDescription));
    res.status(500).json({ message: error.message });
  }
};