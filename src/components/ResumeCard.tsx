import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Trash2, ExternalLink, ArrowRight, Copy } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/axios';

export default function ResumeCard({ resume, onDeleted, onDuplicated }: any) {
  const [isDuplicating, setIsDuplicating] = React.useState(false);
  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.confirm('Are you sure you want to delete this resume?')) {
      try {
        await api.delete(`/resumes/${resume._id}`);
        toast.success('Resume deleted');
        if (onDeleted) onDeleted(resume._id);
      } catch (error) {
        toast.error('Failed to delete resume');
      }
    }
  };

  const handleDuplicate = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDuplicating(true);
    try {
      const res = await api.post(`/resumes/${resume._id}/duplicate`);
      toast.success('Resume duplicated');
      if (onDuplicated) onDuplicated(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to duplicate resume');
    } finally {
      setIsDuplicating(false);
    }
  };

  return (
    <div className="flex items-center p-4 bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl transition-all group hover:bg-white/10 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-[#3b82f6] opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="w-12 h-12 bg-[#3b82f6]/10 rounded-xl flex items-center justify-center mr-4 text-[#3b82f6] shadow-[0_0_10px_rgba(59,130,246,0.2)] group-hover:shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all">
        <FileText size={20} />
      </div>
      
      <div className="flex-1 min-w-0">
        <Link to={`/resume/builder/${resume._id}`} className="text-base font-bold text-white hover:text-[#60a5fa] truncate block transition-colors">
          {resume.title || 'Untitled Resume'}
        </Link>
        <div className="text-[10px] text-gray-400 uppercase font-black tracking-wider mt-0.5">
          Modified {new Date(resume.updatedAt).toLocaleDateString()}
        </div>
      </div>
      
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
        <button onClick={handleDuplicate} disabled={isDuplicating} className="text-gray-400 hover:text-[#3b82f6] p-2 hover:bg-[#3b82f6]/10 rounded-lg transition-colors disabled:opacity-50" title="Duplicate">
          <Copy size={16}/>
        </button>
        <Link to={`/resume/preview/${resume._id}`} className="text-gray-400 hover:text-[#10b981] p-2 hover:bg-[#10b981]/10 rounded-lg transition-colors" title="Preview">
          <ExternalLink size={16}/>
        </Link>
        <button onClick={handleDelete} className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-500/10 rounded-lg transition-colors" title="Delete">
          <Trash2 size={16}/>
        </button>
      </div>
      
      <div className="text-[#3b82f6] ml-2 block group-hover:hidden transition-all opacity-50">
        <ArrowRight size={18} />
      </div>
    </div>
  );
}
