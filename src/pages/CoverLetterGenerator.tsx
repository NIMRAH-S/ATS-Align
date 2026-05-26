import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Briefcase, Sparkles, Copy, Download, Loader2, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/axios';

export default function CoverLetterGenerator() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await api.get('/resumes');
        setResumes(res.data);
        if (res.data.length > 0) setSelectedResume(res.data[0]._id);
      } catch (error) {
        toast.error('Failed to load resumes');
      } finally {
        setFetching(false);
      }
    };
    fetchResumes();
  }, []);

  const handleGenerate = async () => {
    if (!selectedResume) return toast.error('Please select a resume');
    if (!jobDescription || jobDescription.trim().length < 20) return toast.error('Please paste a detailed job description');

    setLoading(true);
    setCoverLetter('');
    try {
      const res = await api.post('/ai/cover-letter', {
        resumeId: selectedResume,
        jobDescription
      });
      setCoverLetter(res.data.coverLetter);
      toast.success('Cover letter generated successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to generate cover letter');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = () => {
    const element = document.createElement("a");
    const file = new Blob([coverLetter], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "Cover_Letter.txt";
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
  };

  if (fetching) {
    return <div className="p-8 flex justify-center items-center min-h-screen"><Loader2 className="animate-spin text-[#3b82f6]" size={40} /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 w-full">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#f59e0b] to-[#d97706] inline-block mb-2 text-glow">
          AI Cover Letter Generator
        </h1>
        <p className="text-gray-400">Instantly generate tailored cover letters that match your resume to any job description.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Side: Inputs */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-8 rounded-3xl relative overflow-hidden h-fit"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-[#3b82f6]" />
          
          <div className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-2">
                <FileText size={16} className="text-[#3b82f6]" /> Select Resume Context
              </label>
              {resumes.length === 0 ? (
                <div className="text-sm text-yellow-500 bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-xl">
                  You need to create a resume first to generate a cover letter.
                </div>
              ) : (
                <select 
                  value={selectedResume}
                  onChange={(e) => setSelectedResume(e.target.value)}
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] text-white transition-all appearance-none cursor-pointer"
                >
                  {resumes.map(r => (
                    <option key={r._id} value={r._id}>{r.title || 'Untitled Resume'}</option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-300 mb-2">
                <Briefcase size={16} className="text-[#8b5cf6]" /> Job Description
              </label>
              <textarea 
                rows={10}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here. The AI will analyze the requirements and map them to your resume..."
                className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[#8b5cf6] text-white transition-all resize-none shadow-inner"
              />
            </div>

            <button 
              onClick={handleGenerate}
              disabled={loading || resumes.length === 0}
              className="w-full py-4 bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group active:scale-[0.98]"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles className="group-hover:animate-pulse" size={18} />}
              {loading ? 'Analyzing & Generating...' : 'Generate Cover Letter'}
            </button>
          </div>
        </motion.div>

        {/* Right Side: Output */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-8 rounded-3xl relative overflow-hidden flex flex-col min-h-[600px]"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-[#f59e0b]" />
          
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles size={20} className="text-[#f59e0b]" /> Generated Letter
            </h2>
            {coverLetter && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={copyToClipboard}
                  className="p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/10 flex items-center gap-2 text-sm font-medium"
                >
                  {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button 
                  onClick={downloadText}
                  className="p-2 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/10 flex items-center gap-2 text-sm font-medium"
                >
                  <Download size={16} /> Download
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 border border-dashed border-white/10 rounded-2xl bg-black/20">
              <div className="w-16 h-16 rounded-full bg-[#f59e0b]/20 flex items-center justify-center relative">
                <Sparkles className="text-[#f59e0b] animate-pulse" size={32} />
                <div className="absolute inset-0 rounded-full border-t-2 border-[#f59e0b] animate-spin" />
              </div>
              <p className="text-sm text-gray-400">Writing your perfect cover letter...</p>
            </div>
          ) : coverLetter ? (
            <textarea 
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="flex-1 w-full p-6 bg-black/40 border border-white/10 rounded-2xl focus:outline-none focus:border-[#f59e0b] text-gray-200 transition-all resize-none shadow-inner text-sm leading-relaxed"
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 border border-dashed border-white/10 rounded-2xl bg-black/20 text-center p-8">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-2">
                <FileText className="text-gray-500" size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-300">No Letter Generated Yet</h3>
              <p className="text-sm text-gray-500 max-w-xs">Select a resume and paste a job description on the left to get started.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
