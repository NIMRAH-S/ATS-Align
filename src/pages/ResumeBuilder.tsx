import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Plus, Trash2, ArrowLeft, Loader2, X, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import AIAssistant from '../components/AIAssistant';

// Limits to keep resume on one page
const LIMITS = {
  summary: 600,        // chars
  experience: 4,       // max entries
  expDescription: 400, // chars per experience
  projects: 3,         // max entries
  projDescription: 250,// chars per project
  skills: 20,          // max skills
  education: 3,        // max entries
  certifications: 5,   // max entries
};

export default function ResumeBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [resumeId, setResumeId] = useState<string | null>(id || null);
  const [hasHydrated, setHasHydrated] = useState(!isEditing);

  const [isTailorModalOpen, setIsTailorModalOpen] = useState(false);
  const [tailorJobDescription, setTailorJobDescription] = useState('');
  const [isTailoring, setIsTailoring] = useState(false);

  const [title, setTitle] = useState('Untitled Resume');
  const [personalInfo, setPersonalInfo] = useState({ name: '', email: '', phone: '', location: '', linkedin: '', github: '' });
  const [summary, setSummary] = useState('');
  const [experience, setExperience] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (isEditing) {
      api.get(`/resumes/${id}`).then(res => {
        const d = res.data;
        setResumeId(d._id);
        setTitle(d.title || 'Untitled Resume');
        setPersonalInfo(d.personalInfo || {});
        setSummary(d.summary || '');
        setExperience(d.experience || []);
        setEducation(d.education || []);
        setSkills(d.skills || []);
        setProjects(d.projects || []);
        setCertifications(d.certifications || []);
        setHasHydrated(true);
      }).catch(() => {
        toast.error('Failed to load resume');
        navigate('/dashboard');
      }).finally(() => setLoading(false));
    }
  }, [id, isEditing, navigate]);

  const buildResumePayload = () => ({ title, personalInfo, summary, experience, education, skills, projects, certifications });

  const hasAnyContent = () => {
    const personalValues = Object.values(personalInfo || {}).filter(Boolean);
    return title.trim() !== '' || summary.trim() !== '' || personalValues.length > 0 || experience.length > 0 || education.length > 0 || skills.length > 0 || projects.length > 0 || certifications.length > 0;
  };

  useEffect(() => {
    if (!hasHydrated) return;
    if (!resumeId && !hasAnyContent()) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        setAutoSaving(true);
        const payload = buildResumePayload();
        if (resumeId) {
          await api.put(`/resumes/${resumeId}`, payload);
        } else {
          const res = await api.post('/resumes', payload);
          setResumeId(res.data._id);
          navigate(`/resume/builder/${res.data._id}`, { replace: true });
        }
        setLastSavedAt(new Date());
      } catch (error) {
        console.error('Auto-save failed', error);
      } finally {
        setAutoSaving(false);
      }
    }, 1200);

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [title, personalInfo, summary, experience, education, skills, projects, certifications, hasHydrated, resumeId, navigate]);

  const handleTailorResume = async () => {
    if (!resumeId) return toast.error('Please save the resume first before tailoring it.');
    if (!tailorJobDescription || tailorJobDescription.trim().length < 20) return toast.error('Please paste a complete job description');
    setIsTailoring(true);
    try {
      const res = await api.post('/ai/tailor-resume', { resumeId, jobDescription: tailorJobDescription });
      const { summary: newSummary, experience: newExperience } = res.data;
      if (newSummary) setSummary(newSummary);
      if (newExperience?.length > 0) setExperience(newExperience);
      toast.success('Resume tailored successfully!');
      setIsTailorModalOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to tailor resume');
    } finally {
      setIsTailoring(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (resumeId) {
        await api.put(`/resumes/${resumeId}`, buildResumePayload());
        toast.success('Resume updated');
        navigate(`/resume/preview/${resumeId}`);
      } else {
        const res = await api.post('/resumes', buildResumePayload());
        setResumeId(res.data._id);
        toast.success('Resume created');
        navigate(`/resume/preview/${res.data._id}`);
      }
    } catch (error) {
      toast.error('Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const handleArrayChange = (setter: any, index: number, field: string, value: any) => {
    setter((prev: any[]) => {
      const copy = [...prev];
      copy[index][field] = value;
      return copy;
    });
  };

  const addArrayItem = (setter: any, defaultObj: any, max: number, label: string) => {
    setter((prev: any[]) => {
      if (prev.length >= max) {
        toast.error(`Maximum ${max} ${label} allowed to keep resume on one page`);
        return prev;
      }
      return [...prev, defaultObj];
    });
  };

  const removeArrayItem = (setter: any, index: number) => { setter((prev: any[]) => prev.filter((_, i) => i !== index)); };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (skills.length >= LIMITS.skills) return toast.error(`Maximum ${LIMITS.skills} skills allowed`);
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  if (loading) return <div className="p-8 flex justify-center items-center h-screen"><Loader2 className="animate-spin text-[#3b82f6]" size={40} /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 w-full">
      {/* Top Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-center glass-card p-5 rounded-2xl mb-8 sticky top-4 z-50 shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-white/10 backdrop-blur-xl gap-4"
      >
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white">
            <ArrowLeft size={20} />
          </button>
          <div className="relative group flex-1 md:w-64">
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="text-xl font-bold bg-transparent border-b border-transparent focus:border-[#3b82f6] hover:border-white/20 focus:outline-none px-2 py-1 transition-all text-white w-full peer"
              placeholder="Resume Title"
            />
            <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#3b82f6] peer-focus:w-full transition-all duration-300" />
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto justify-end">
          <div className="text-xs text-gray-400">
            {autoSaving ? 'Auto-saving...' : lastSavedAt ? `Saved ${lastSavedAt.toLocaleTimeString()}` : 'Changes save automatically'}
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] hover:shadow-[0_0_20px_rgba(139,92,246,0.6)] text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg disabled:opacity-70 active:scale-95 overflow-hidden relative group"
          >
            {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            <span className="relative z-10">Save & Preview</span>
          </button>
        </div>
      </motion.div>

      <div className="space-y-8">
        {/* Personal Info */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="glass-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#f59e0b]" />
          <h2 className="text-xl font-extrabold text-white mb-6 tracking-wide">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            {[
              { key: 'name', placeholder: 'Full Name' },
              { key: 'email', placeholder: 'Email Address', type: 'email' },
              { key: 'phone', placeholder: 'Phone Number' },
              { key: 'location', placeholder: 'Location (City, State)' },
              { key: 'linkedin', placeholder: 'LinkedIn URL' },
              { key: 'github', placeholder: 'GitHub/Portfolio URL' }
            ].map(({ key, placeholder, type = 'text' }) => (
              <div key={key} className="relative group">
                <input
                  type={type}
                  placeholder={placeholder}
                  value={(personalInfo as any)[key] || ''}
                  onChange={e => setPersonalInfo({ ...personalInfo, [key]: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-[#f59e0b] focus:ring-1 focus:ring-[#f59e0b] text-white transition-all peer"
                />
                <label className="absolute -top-2 left-3 bg-[#1e293b] px-1 text-[10px] uppercase font-bold tracking-wider text-gray-400 peer-focus:text-[#f59e0b] transition-colors">{placeholder}</label>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Summary */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="glass-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#8b5cf6]" />
          <h2 className="text-xl font-extrabold text-white mb-6 tracking-wide">Professional Summary</h2>
          <div className="relative group">
            {/* Issue 3 FIX: overflow-y-auto + max-h to prevent page scroll */}
            <textarea
              rows={4}
              maxLength={LIMITS.summary}
              placeholder="Briefly describe your professional background, key achievements, and career goals..."
              value={summary}
              onChange={e => setSummary(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6] text-white transition-all resize-none peer overflow-y-auto"
              style={{ maxHeight: '150px' }}
            />
            <label className="absolute -top-2 left-3 bg-[#1e293b] px-1 text-[10px] uppercase font-bold tracking-wider text-gray-400 peer-focus:text-[#8b5cf6] transition-colors">Summary</label>
            <div className="text-xs text-gray-500 text-right mt-1">{summary.length}/{LIMITS.summary} chars</div>
          </div>
          <AIAssistant sectionName="Professional Summary" currentText={summary} onApply={setSummary} />
        </motion.section>

        {/* Experience */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="glass-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#3b82f6]" />
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-extrabold text-white tracking-wide">Work Experience <span className="text-sm font-normal text-gray-400">({experience.length}/{LIMITS.experience})</span></h2>
            <button onClick={() => addArrayItem(setExperience, { company: '', role: '', duration: '', description: '' }, LIMITS.experience, 'experience entries')} className="flex items-center gap-1 text-sm text-[#3b82f6] hover:text-[#60a5fa] font-bold bg-[#3b82f6]/10 px-3 py-1.5 rounded-lg border border-[#3b82f6]/20 transition-all hover:bg-[#3b82f6]/20">
              <Plus size={16} /> Add
            </button>
          </div>
          <div className="space-y-6">
            <AnimatePresence>
              {experience.map((exp, index) => (
                <motion.div key={index} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="p-6 bg-black/20 rounded-2xl border border-white/5 relative group">
                  <button onClick={() => removeArrayItem(setExperience, index)} className="absolute top-6 right-6 text-gray-500 hover:text-red-500 transition-colors p-1 rounded-md hover:bg-red-500/10">
                    <Trash2 size={18} />
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mr-10">
                    <input placeholder="Company Name" value={exp.company} onChange={e => handleArrayChange(setExperience, index, 'company', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#3b82f6]" />
                    <input placeholder="Job Title" value={exp.role} onChange={e => handleArrayChange(setExperience, index, 'role', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#3b82f6]" />
                    <input placeholder="Duration (e.g., Jan 2020 - Present)" value={exp.duration} onChange={e => handleArrayChange(setExperience, index, 'duration', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#3b82f6] md:col-span-2" />
                  </div>
                  {/* Issue 3 FIX: scroll inside textarea, not page */}
                  <textarea
                    rows={3}
                    maxLength={LIMITS.expDescription}
                    placeholder="Describe your responsibilities and numeric achievements..."
                    value={exp.description}
                    onChange={e => handleArrayChange(setExperience, index, 'description', e.target.value)}
                    className="w-full px-4 py-3 border border-white/10 bg-white/5 rounded-lg text-white resize-none focus:outline-none focus:border-[#3b82f6] overflow-y-auto"
                    style={{ maxHeight: '120px' }}
                  />
                  <div className="text-xs text-gray-500 text-right mb-2">{exp.description?.length || 0}/{LIMITS.expDescription} chars</div>
                  <AIAssistant sectionName={`Experience: ${exp.role} at ${exp.company || 'Company'}`} currentText={exp.description} onApply={(val: any) => handleArrayChange(setExperience, index, 'description', val)} />
                </motion.div>
              ))}
            </AnimatePresence>
            {experience.length === 0 && (
              <div className="text-sm text-gray-500 text-center py-8 bg-black/10 rounded-2xl border border-dashed border-white/10">No work experience added yet.</div>
            )}
          </div>
        </motion.section>

        {/* Education */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="glass-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#10b981]" />
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-extrabold text-white tracking-wide">Education <span className="text-sm font-normal text-gray-400">({education.length}/{LIMITS.education})</span></h2>
            <button onClick={() => addArrayItem(setEducation, { institution: '', degree: '', year: '', gpa: '' }, LIMITS.education, 'education entries')} className="flex items-center gap-1 text-sm text-[#10b981] hover:text-[#34d399] font-bold bg-[#10b981]/10 px-3 py-1.5 rounded-lg border border-[#10b981]/20 transition-all hover:bg-[#10b981]/20"><Plus size={16} /> Add</button>
          </div>
          <div className="space-y-4">
            {education.map((edu, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-black/20 rounded-2xl border border-white/5 relative pr-12">
                <button onClick={() => removeArrayItem(setEducation, index)} className="absolute top-1/2 -translate-y-1/2 right-4 text-gray-500 hover:text-red-500"><Trash2 size={18} /></button>
                <input placeholder="Institution Name" value={edu.institution} onChange={e => handleArrayChange(setEducation, index, 'institution', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#10b981]" />
                <input placeholder="Degree / Field of Study" value={edu.degree} onChange={e => handleArrayChange(setEducation, index, 'degree', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#10b981]" />
                <input placeholder="Year/Duration" value={edu.year} onChange={e => handleArrayChange(setEducation, index, 'year', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#10b981]" />
                <input placeholder="GPA (Optional)" value={edu.gpa} onChange={e => handleArrayChange(setEducation, index, 'gpa', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#10b981]" />
              </div>
            ))}
          </div>
        </motion.section>

        {/* Skills */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="glass-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#ec4899]" />
          <h2 className="text-xl font-extrabold text-white mb-6 tracking-wide">Skills <span className="text-sm font-normal text-gray-400">({skills.length}/{LIMITS.skills})</span></h2>
          <form onSubmit={handleAddSkill} className="flex gap-3 mb-6">
            <input placeholder="Add a skill (e.g. React.js, Python, Leadership)" value={newSkill} onChange={e => setNewSkill(e.target.value)} className="flex-1 px-4 py-3 border border-white/10 bg-white/5 rounded-xl text-white focus:outline-none focus:border-[#ec4899] focus:ring-1 focus:ring-[#ec4899]" />
            <button type="submit" className="px-6 py-3 bg-gradient-to-r from-[#ec4899] to-[#d946ef] shadow-[0_0_15px_rgba(236,72,153,0.3)] text-white font-bold rounded-xl active:scale-95 transition-all">Add</button>
          </form>
          <div className="flex flex-wrap gap-3">
            <AnimatePresence>
              {skills.map((skill, index) => (
                <motion.span key={index} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} layout className="bg-[#ec4899]/10 text-[#ec4899] border border-[#ec4899]/30 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                  {skill}
                  <button type="button" onClick={() => removeArrayItem(setSkills, index)} className="text-[#ec4899]/50 hover:text-white transition-colors ml-1"><X size={14} /></button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Certifications */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.55 }} className="glass-card p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#14b8a6]" />
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-extrabold text-white tracking-wide">Certifications <span className="text-sm font-normal text-gray-400">({certifications.length}/{LIMITS.certifications})</span></h2>
            <button onClick={() => addArrayItem(setCertifications, { name: '', issuer: '', year: '' }, LIMITS.certifications, 'certifications')} className="flex items-center gap-1 text-sm text-[#14b8a6] hover:text-[#2dd4bf] font-bold bg-[#14b8a6]/10 px-3 py-1.5 rounded-lg border border-[#14b8a6]/20 transition-all hover:bg-[#14b8a6]/20"><Plus size={16} /> Add</button>
          </div>
          <div className="space-y-4">
            {certifications.map((cert, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-black/20 rounded-2xl border border-white/5 relative pr-12">
                <button onClick={() => removeArrayItem(setCertifications, index)} className="absolute top-1/2 -translate-y-1/2 right-4 text-gray-500 hover:text-red-500"><Trash2 size={18} /></button>
                <input placeholder="Certification Name" value={cert.name} onChange={e => handleArrayChange(setCertifications, index, 'name', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#14b8a6]" />
                <input placeholder="Issuing Organization" value={cert.issuer} onChange={e => handleArrayChange(setCertifications, index, 'issuer', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#14b8a6]" />
                <input placeholder="Year" value={cert.year} onChange={e => handleArrayChange(setCertifications, index, 'year', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#14b8a6]" />
              </div>
            ))}
          </div>
        </motion.section>

        {/* Projects */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }} className="glass-card p-8 rounded-3xl relative overflow-hidden mb-20">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#f97316]" />
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-extrabold text-white tracking-wide">Projects <span className="text-sm font-normal text-gray-400">({projects.length}/{LIMITS.projects})</span></h2>
            <button onClick={() => addArrayItem(setProjects, { title: '', description: '', techStack: '', link: '' }, LIMITS.projects, 'projects')} className="flex items-center gap-1 text-sm text-[#f97316] hover:text-[#fb923c] font-bold bg-[#f97316]/10 px-3 py-1.5 rounded-lg border border-[#f97316]/20 transition-all hover:bg-[#f97316]/20"><Plus size={16} /> Add Project</button>
          </div>
          <div className="space-y-6">
            {projects.map((proj, index) => (
              <div key={index} className="p-6 bg-black/20 rounded-2xl border border-white/5 relative group">
                <button onClick={() => removeArrayItem(setProjects, index)} className="absolute top-6 right-6 text-gray-500 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mr-10">
                  <input placeholder="Project Title" value={proj.title} onChange={e => handleArrayChange(setProjects, index, 'title', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#f97316]" />
                  <input placeholder="Link to Project (Optional)" value={proj.link} onChange={e => handleArrayChange(setProjects, index, 'link', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#f97316]" />
                  <input placeholder="Tech Stack (e.g., React, Node, MongoDB)" value={proj.techStack} onChange={e => handleArrayChange(setProjects, index, 'techStack', e.target.value)} className="px-4 py-2 border border-white/10 bg-white/5 rounded-lg w-full text-white focus:outline-none focus:border-[#f97316] md:col-span-2" />
                </div>
                {/* Issue 3 FIX: scroll inside textarea */}
                <textarea
                  rows={3}
                  maxLength={LIMITS.projDescription}
                  placeholder="Describe the project objective, your role, and the outcome..."
                  value={proj.description}
                  onChange={e => handleArrayChange(setProjects, index, 'description', e.target.value)}
                  className="w-full px-4 py-3 border border-white/10 bg-white/5 rounded-lg text-white resize-none focus:outline-none focus:border-[#f97316] mb-1 overflow-y-auto"
                  style={{ maxHeight: '100px' }}
                />
                <div className="text-xs text-gray-500 text-right mb-2">{proj.description?.length || 0}/{LIMITS.projDescription} chars</div>
                <AIAssistant sectionName={`Project: ${proj.title || 'Untitled'}`} currentText={proj.description} onApply={(val: any) => handleArrayChange(setProjects, index, 'description', val)} />
              </div>
            ))}
          </div>
        </motion.section>
      </div>

      {/* Floating Tailor Button */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsTailorModalOpen(true)}
        className="fixed bottom-8 right-8 bg-gradient-to-r from-[#f59e0b] to-[#d97706] text-white p-4 rounded-full shadow-[0_10px_30px_rgba(245,158,11,0.5)] z-40 flex items-center justify-center"
      >
        <Sparkles size={24} />
      </motion.button>

      {/* Tailor Modal */}
      <AnimatePresence>
        {isTailorModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsTailorModalOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="glass-card w-full max-w-2xl rounded-3xl overflow-hidden relative z-10 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h3 className="text-xl font-bold text-white flex items-center gap-2"><Sparkles className="text-[#f59e0b]" /> Tailor to Job</h3>
                <button onClick={() => setIsTailorModalOpen(false)} className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"><X size={20} /></button>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-400 mb-4">Paste a job description. Our AI will rewrite your Summary and Experience to highlight the most relevant skills.</p>
                <textarea rows={10} value={tailorJobDescription} onChange={(e) => setTailorJobDescription(e.target.value)} placeholder="Paste job description here..." className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[#f59e0b] text-white transition-all resize-none shadow-inner mb-4 text-sm" />
                <button onClick={handleTailorResume} disabled={isTailoring || !tailorJobDescription || !resumeId} className="w-full py-3 bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:shadow-[0_0_20px_rgba(245,158,11,0.5)] text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                  {isTailoring ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                  {isTailoring ? 'Rewriting Resume...' : 'Tailor Resume Now'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}