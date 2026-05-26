import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, Download, ArrowLeft, Loader2, Target, X, CheckCircle, AlertTriangle, Copy } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import ResumeTemplate from '../components/ResumeTemplate';

export default function ResumePreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [templateStyle, setTemplateStyle] = useState('modern');
  const [isAtsModalOpen, setIsAtsModalOpen] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [atsResult, setAtsResult] = useState<any>(null);
  const resumeRef = useRef(null);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await api.get(`/resumes/${id}`);
        setResume(res.data);
      } catch (error) {
        toast.error('Failed to load resume details.');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [id, navigate]);

  const handleDownloadPdf = () => {
    window.print();
    toast.success('Print dialog opened. Save as PDF for best quality!');
  };

  const handleScanATS = async () => {
    if (!jobDescription || jobDescription.trim().length < 20) {
      return toast.error('Please paste a complete job description');
    }
    setIsScanning(true);
    try {
      const res = await api.post('/ai/ats-score', {
        resumeId: id,
        jobDescription
      });
      setAtsResult(res.data);
    } catch (error) {
      toast.error('Failed to scan ATS score');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDuplicate = async () => {
    setDuplicating(true);
    try {
      const res = await api.post(`/resumes/${id}/duplicate`);
      toast.success('Resume duplicated successfully');
      navigate(`/resume/preview/${res.data._id}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to duplicate resume');
    } finally {
      setDuplicating(false);
    }
  };

  if (loading) return <div className="p-8 flex justify-center items-center min-h-screen"><Loader2 className="animate-spin mx-auto text-[#f59e0b]" size={40} /></div>;
  if (!resume) return <div className="p-8 text-center mt-20 text-white">Resume not found</div>;

  return (
    <div className="relative z-10 py-8 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Controls */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-center glass-card p-5 rounded-2xl mb-8 sticky top-4 z-50 shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-white/10 backdrop-blur-xl gap-4"
        >
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-bold text-white flex items-center gap-3">
              {resume.title} 
              <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/20 text-xs font-bold text-gray-300 uppercase tracking-wider">Preview</span>
            </h1>
          </div>
          
          <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/10">
            {['modern', 'minimalist', 'creative'].map(style => (
              <button
                key={style}
                onClick={() => setTemplateStyle(style)}
                className={`px-4 py-1.5 text-sm font-bold rounded-lg capitalize transition-all ${templateStyle === style ? 'bg-white/20 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                {style}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto flex-wrap md:flex-nowrap justify-end">
            <button onClick={() => setIsAtsModalOpen(true)} className="flex-1 md:flex-none px-4 py-2 border border-[#8b5cf6]/50 text-[#c4b5fd] bg-[#8b5cf6]/10 hover:bg-[#8b5cf6]/20 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm">
              <Target size={16} /> ATS Scan
            </button>
            <button onClick={handleDuplicate} disabled={duplicating} className="flex-1 md:flex-none px-4 py-2 border border-[#3b82f6]/50 text-[#93c5fd] bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50">
              {duplicating ? <Loader2 className="animate-spin" size={16} /> : <Copy size={16} />} 
              Duplicate
            </button>
            <button onClick={() => navigate(`/resume/builder/${resume._id}`)} className="flex-1 md:flex-none px-4 py-2 border border-white/20 text-white bg-white/5 hover:bg-white/10 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm">
              <FileText size={16} /> Edit
            </button>
            <button 
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="flex-[2] md:flex-none px-6 py-2 bg-gradient-to-r from-[#f59e0b] to-[#d97706] hover:shadow-[0_0_20px_rgba(245,158,11,0.6)] text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed active:scale-95 text-sm"
            >
              {downloading ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
              Export PDF
            </button>
          </div>
        </motion.div>

        {/* Paper Container to center the A4 page */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center overflow-x-auto pb-20 px-4"
        >
          <div id="resume-print-container" className="shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 hover:shadow-[0_20px_60px_rgba(245,158,11,0.2)] transition-shadow duration-500 rounded-sm">
            <ResumeTemplate ref={resumeRef} data={resume} templateStyle={templateStyle} />
          </div>
        </motion.div>

        {/* ATS Scan Modal */}
        <AnimatePresence>
          {isAtsModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAtsModalOpen(false)} />
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="glass-card w-full max-w-2xl rounded-3xl overflow-hidden relative z-10 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
              >
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2"><Target className="text-[#8b5cf6]" /> ATS Match Scanner</h3>
                  <button onClick={() => setIsAtsModalOpen(false)} className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"><X size={20} /></button>
                </div>
                
                <div className="p-6">
                  {!atsResult ? (
                    <>
                      <p className="text-sm text-gray-400 mb-4">Paste the job description you are applying for. Our AI will analyze your resume against the requirements and predict your ATS match score.</p>
                      <textarea 
                        rows={8}
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Job description..."
                        className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[#8b5cf6] text-white transition-all resize-none shadow-inner mb-4"
                      />
                      <button 
                        onClick={handleScanATS}
                        disabled={isScanning || !jobDescription}
                        className="w-full py-3 bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isScanning ? <Loader2 className="animate-spin" size={18} /> : <Target size={18} />}
                        {isScanning ? 'Analyzing Match...' : 'Scan Resume'}
                      </button>
                    </>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex flex-col items-center justify-center p-6 bg-black/20 rounded-2xl border border-white/5 relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-full h-1 ${atsResult.score >= 80 ? 'bg-green-500' : atsResult.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                        <div className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Match Score</div>
                        <div className={`text-6xl font-black ${atsResult.score >= 80 ? 'text-green-500' : atsResult.score >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
                          {atsResult.score}%
                        </div>
                      </div>

                      <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2"><AlertTriangle size={16} className="text-yellow-500" /> Missing Keywords</h4>
                        <div className="flex flex-wrap gap-2">
                          {atsResult.missingKeywords.map((kw: string, i: number) => (
                            <span key={i} className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm font-medium">{kw}</span>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white/5 rounded-2xl p-5 border border-white/10">
                        <h4 className="font-bold text-white mb-2 flex items-center gap-2"><CheckCircle size={16} className="text-blue-500" /> Improvement Advice</h4>
                        <p className="text-sm text-gray-300 leading-relaxed">{atsResult.feedback}</p>
                      </div>

                      <button 
                        onClick={() => { setAtsResult(null); setIsAtsModalOpen(false); navigate(`/resume/builder/${id}`); }}
                        className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all"
                      >
                        Edit Resume to Improve Score
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
