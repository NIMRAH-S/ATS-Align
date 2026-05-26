import React, { useState } from 'react';
import { Link as LinkIcon, Trash2, FileText, Calendar, Clock, Loader2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Draggable } from '@hello-pangea/dnd';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';

const statusGlows: Record<string, string> = {
  Applied: 'shadow-[0_0_10px_rgba(59,130,246,0.3)] border-[#3b82f6]/30 bg-[#3b82f6]/5',
  Interview: 'shadow-[0_0_10px_rgba(245,158,11,0.3)] border-[#f59e0b]/30 bg-[#f59e0b]/5',
  Offer: 'shadow-[0_0_10px_rgba(16,185,129,0.3)] border-[#10b981]/30 bg-[#10b981]/5',
  Rejected: 'shadow-[0_0_10px_rgba(239,68,68,0.3)] border-[#ef4444]/30 bg-[#ef4444]/5',
  Hired: 'shadow-[0_0_10px_rgba(139,92,246,0.3)] border-[#8b5cf6]/30 bg-[#8b5cf6]/5',
};

const badgeColors: Record<string, string> = {
  Applied: 'bg-[#3b82f6]/20 text-[#60a5fa] border-[#3b82f6]/30',
  Interview: 'bg-[#f59e0b]/20 text-[#fcd34d] border-[#f59e0b]/30',
  Offer: 'bg-[#10b981]/20 text-[#34d399] border-[#10b981]/30',
  Rejected: 'bg-[#ef4444]/20 text-[#f87171] border-[#ef4444]/30',
  Hired: 'bg-[#8b5cf6]/20 text-[#c4b5fd] border-[#8b5cf6]/30',
};

export default function JobCard({ job, index, onDeleted, onUpdated }: any) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notes, setNotes] = useState(job.notes || '');
  const [interviewDate, setInterviewDate] = useState(job.interviewDate ? new Date(job.interviewDate).toISOString().split('T')[0] : '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveDetails = async () => {
    setIsSaving(true);
    try {
      const res = await api.put(`/jobs/${job._id}`, {
        notes,
        interviewDate: interviewDate || undefined
      });
      toast.success('Job details saved');
      if (onUpdated) onUpdated(res.data);
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Failed to save details');
    } finally {
      setIsSaving(false);
    }
  };

  const isUrgent = () => {
    if (job.status !== 'Interview' || !job.interviewDate) return false;
    const diffTime = new Date(job.interviewDate).getTime() - new Date().getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 3;
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/jobs/${job._id}`);
      toast.success('Job deleted');
      setTimeout(() => {
        if (onDeleted) onDeleted(job._id);
      }, 300); // Wait for exit animation
    } catch (error) {
      setIsDeleting(false);
      toast.error('Failed to delete job');
    }
  };

  return (
    <>
    <Draggable draggableId={job._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={{
            ...provided.draggableProps.style,
            opacity: isDeleting ? 0 : 1,
            transform: isDeleting ? 'scale(0.8)' : provided.draggableProps.style?.transform,
            transition: isDeleting ? 'all 0.3s ease' : undefined
          }}
          className="mb-3"
        >
          <motion.div 
            initial={{ opacity: 0, rotateY: 90, scale: 0.9 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className={`p-4 rounded-2xl relative transition-colors border group ${snapshot.isDragging ? statusGlows[job.status] : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
          >
            <div className="flex justify-between items-start mb-2 relative">
              <span className="text-sm font-bold text-white pr-2">{job.company}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-md font-black uppercase border ${badgeColors[job.status]}`}>
                {job.status}
              </span>
            </div>
            
            <div className="text-xs text-gray-400 font-medium mb-3">{job.jobTitle}</div>
            {job.resumeId && (
              <div className="text-[10px] text-[#f59e0b] font-semibold mb-2">
                Resume: {job.resumeId.title || 'Linked resume'}
              </div>
            )}
            
            <div className="flex justify-between items-center text-[10px] text-gray-500">
              <span className="font-mono">{new Date(job.dateApplied).toLocaleDateString()}</span>
              <div className="flex gap-2">
                {job.jobUrl && (
                  <a 
                    href={job.jobUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="hover:text-[#3b82f6] transition-colors p-1 rounded hover:bg-[#3b82f6]/20"
                    onPointerDown={(e) => e.stopPropagation()} // Prevent drag on click
                  >
                    <LinkIcon size={14} />
                  </a>
                )}
                <button 
                  onClick={() => setIsModalOpen(true)} 
                  className="hover:text-[#f59e0b] transition-colors p-1 rounded hover:bg-[#f59e0b]/20"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <FileText size={14} />
                </button>
                <button 
                  onClick={handleDelete} 
                  className="hover:text-red-500 transition-colors p-1 rounded hover:bg-red-500/20"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {isUrgent() && (
              <div className="mt-3 flex items-center gap-1.5 text-[10px] text-red-400 font-bold bg-red-500/10 p-1.5 rounded-lg border border-red-500/20">
                <Clock size={12} className="animate-pulse" /> Interview coming up!
              </div>
            )}
          </motion.div>
        </div>
      )}
    </Draggable>
    
    <AnimatePresence>
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-card w-full max-w-lg rounded-3xl overflow-hidden relative z-10 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
          >
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="text-xl font-bold text-white flex items-center gap-2"><FileText className="text-[#3b82f6]" /> Job Details</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"><X size={20} /></button>
            </div>
            
            <div className="p-6 space-y-5">
              {job.status === 'Interview' && (
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    <Calendar size={14} /> Interview Date
                  </label>
                  <input 
                    type="date" 
                    value={interviewDate} 
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[#f59e0b] text-white transition-all shadow-inner [color-scheme:dark]"
                  />
                </div>
              )}
              
              <div>
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  <FileText size={14} /> Notes & Feedback
                </label>
                <textarea 
                  rows={6}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Jot down interview questions, impressions, or next steps..."
                  className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] text-white transition-all resize-none shadow-inner"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 transition-colors">Cancel</button>
                <button 
                  onClick={handleSaveDetails}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="animate-spin" size={16} />}
                  Save Details
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}
