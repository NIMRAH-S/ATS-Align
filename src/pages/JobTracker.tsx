import React, { useState, useEffect } from 'react';
import { Plus, CheckCircle, Clock, XCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import JobCard from '../components/JobCard';
import { toast } from 'react-hot-toast';

const columns = [
  { id: 'Applied', title: 'Applied', color: 'text-blue-400', border: 'border-blue-400/30' },
  { id: 'Interview', title: 'Interview', color: 'text-yellow-400', border: 'border-yellow-400/30' },
  { id: 'Offer', title: 'Offer', color: 'text-green-400', border: 'border-green-400/30' },
  { id: 'Rejected', title: 'Rejected', color: 'text-red-400', border: 'border-red-400/30' },
];

export default function JobTracker() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<any[]>([]);
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  // New Job Form State
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('Applied');
  const [resumeId, setResumeId] = useState('');

  useEffect(() => {
    fetchJobs();
    fetchResumes();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs');
      setJobs(res.data);
    } catch (error) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resumes');
      setResumes(res.data);
    } catch (error) {
      toast.error('Failed to load resumes');
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !jobTitle) {
      return toast.error('Company and Job Title are required');
    }
    
    try {
      const res = await api.post('/jobs', { company, jobTitle, jobUrl, notes, status, resumeId: resumeId || undefined });
      setJobs([res.data, ...jobs]);
      setIsAdding(false);
      setCompany(''); setJobTitle(''); setJobUrl(''); setNotes(''); setStatus('Applied'); setResumeId('');
      toast.success('Job application added');
    } catch (error) {
      toast.error('Failed to add job application');
    }
  };

  const updateJobStatus = async (jobId: string, newStatus: string) => {
    try {
      await api.put(`/jobs/${jobId}`, { status: newStatus });
    } catch (error) {
      toast.error('Failed to update job status');
      fetchJobs(); // Revert on failure
    }
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // Optimistically update UI
    const updatedJobs = Array.from(jobs);
    const jobIndex = updatedJobs.findIndex(j => j._id === draggableId);
    if (jobIndex > -1) {
      const [movedJob] = updatedJobs.splice(jobIndex, 1);
      movedJob.status = destination.droppableId;
      
      // We don't have exact ordering in UI yet since backend doesn't store orderIndex natively, 
      // but we visually move it to the correct column
      updatedJobs.push(movedJob);
      setJobs(updatedJobs);

      // Persist status change
      updateJobStatus(draggableId, destination.droppableId);

      if (source.droppableId !== 'Interview' && destination.droppableId === 'Interview') {
        const linkedResumeId = movedJob.resumeId?._id || movedJob.resumeId;
        if (linkedResumeId) {
          toast((t) => (
            <div className="flex items-center gap-2">
              <span>Interview reached. Tailor your resume now?</span>
              <button
                className="px-2 py-1 bg-[#f59e0b] text-white rounded-md text-xs"
                onClick={() => {
                  toast.dismiss(t.id);
                  navigate(`/resume/builder/${linkedResumeId}`);
                }}
              >
                Review
              </button>
            </div>
          ));
        } else {
          toast('Interview reached. Link a resume to improve tracking.');
        }
      }
    }
  };

  const handleDeleteJob = (id: string) => {
    setJobs(currentJobs => currentJobs.filter(j => j._id !== id));
  };

  const handleUpdatedJob = (updatedJob: any) => {
    setJobs(currentJobs => currentJobs.map(j => j._id === updatedJob._id ? updatedJob : j));
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-10 h-10 border-4 border-[#3b82f6] border-t-transparent rounded-full animate-spin shadow-[0_0_15px_#3b82f6]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full relative z-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Job Tracker</h1>
          <p className="text-gray-400">Track and manage your application pipeline</p>
        </motion.div>
        <motion.button 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          onClick={() => setIsAdding(!isAdding)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg overflow-hidden relative group active:scale-95 ${
            isAdding ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] text-white hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]'
          }`}
        >
          <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
          <span className="relative z-10 flex items-center gap-2">
            {isAdding ? 'Cancel' : <><Plus size={18} /> Add Application</>}
          </span>
        </motion.button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20, overflow: 'hidden' }}
            className="mb-8 origin-top"
          >
            <div className="glass-card p-8 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[#3b82f6]" />
              <h3 className="text-xl font-bold text-white mb-6">New Application</h3>
              <form onSubmit={handleCreateJob} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Company *</label>
                    <input required value={company} onChange={(e) => setCompany(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-white transition-all" placeholder="Acme Corp" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Job Title *</label>
                    <input required value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-white transition-all" placeholder="Frontend Developer" />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Job URL</label>
                    <input type="url" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-white transition-all" placeholder="https://" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Status</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-4 py-3 bg-[#1e293b] border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-white transition-all appearance-none cursor-pointer">
                      {columns.map(col => <option key={col.id} value={col.id}>{col.title}</option>)}
                      <option value="Hired">Hired</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Attach Resume</label>
                  <select value={resumeId} onChange={(e) => setResumeId(e.target.value)} className="w-full px-4 py-3 bg-[#1e293b] border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-white transition-all appearance-none cursor-pointer">
                    <option value="">No resume linked</option>
                    {resumes.map((resume) => (
                      <option key={resume._id} value={resume._id}>{resume.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Notes</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-[#3b82f6] focus:ring-1 focus:ring-[#3b82f6] text-white transition-all resize-none" rows={2} placeholder="Important details..."></textarea>
                </div>
                <div className="flex justify-end pt-4">
                  <button type="submit" className="bg-[#3b82f6] hover:bg-[#2563eb] text-white px-8 py-3 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] active:scale-95">Save Application</button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <DragDropContext onDragEnd={onDragEnd}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start"
        >
          {columns.map((col, idx) => (
            <div key={col.id} className="flex flex-col bg-black/20 rounded-3xl border border-white/5 overflow-hidden backdrop-blur-md">
              <div className={`p-4 border-b border-white/5 bg-gradient-to-r from-transparent to-white/5 ${col.border} border-t-2`}>
                <div className="flex justify-between items-center">
                  <h3 className={`font-black uppercase tracking-wider text-sm ${col.color}`}>{col.title}</h3>
                  <span className="bg-white/10 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    {jobs.filter(j => j.status === col.id).length}
                  </span>
                </div>
              </div>

              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`p-4 min-h-[400px] transition-colors ${snapshot.isDraggingOver ? 'bg-white/5' : ''}`}
                  >
                    {jobs.filter(j => j.status === col.id).map((job, index) => (
                      <JobCard 
                        key={job._id} 
                        job={job} 
                        index={index} 
                        onDeleted={handleDeleteJob} 
                        onUpdated={handleUpdatedJob}
                      />
                    ))}
                    {provided.placeholder}
                    
                    {jobs.filter(j => j.status === col.id).length === 0 && !snapshot.isDraggingOver && (
                      <div className="h-24 border border-dashed border-white/10 rounded-2xl flex items-center justify-center text-gray-500 text-sm font-medium">
                        Drag here
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </motion.div>
      </DragDropContext>
    </div>
  );
}
