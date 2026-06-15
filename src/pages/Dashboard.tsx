import React, { useContext, useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { AuthContext } from '../context/AuthContext';
import { FileText, Briefcase, Sparkles, Plus, Bell, ArrowRight } from 'lucide-react';
import ResumeCard from '../components/ResumeCard';
import TiltCard from '../components/TiltCard';
import api from '../api/axios';

// Magnetic Button Component
const MagneticButton = ({ children, className = "", onClick, to }: any) => {
  const ref = useRef<HTMLAnchorElement | HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    setPosition({ x: middleX * 0.2, y: middleY * 0.2 });
  };

  const reset = () => {
    setPosition({ x: 0, y: 0 });
  };

  const Component: any = to ? Link : 'button';

  return (
    <Component
      to={to}
      ref={ref as any}
      onClick={onClick}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      className={className}
    >
      <motion.div
        animate={{ x: position.x, y: position.y }}
        transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      >
        {children}
      </motion.div>
    </Component>
  );
};

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [resumes, setResumes] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [aiUsage, setAiUsage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const resumesRes = await api.get('/resumes');
        const jobsRes = await api.get('/jobs');
        const aiRes = await api.get('/ai/history');

        setResumes(resumesRes.data);
        setJobs(jobsRes.data);
        setAiUsage(aiRes.data.length);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const stats = [
    { label: 'Total Resumes', value: resumes.length, color: 'text-blue-400', glow: 'shadow-[0_0_15px_rgba(59,130,246,0.3)]' },
    { label: 'Active Applications', value: jobs.filter(j => j.status === 'Applied' || j.status === 'Interview').length, color: 'text-green-400', glow: 'shadow-[0_0_15px_rgba(74,222,128,0.3)]' },
    { label: 'Pending Interviews', value: jobs.filter(j => j.status === 'Interview').length, color: 'text-[#f59e0b]', glow: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]' },
    { label: 'AI Operations', value: aiUsage, color: 'text-[#8b5cf6]', glow: 'shadow-[0_0_15px_rgba(139,92,246,0.3)]' },
  ];

  const recentJobs = jobs.slice(0, 3);
  const interviewByResume = jobs
    .filter((job) => job.status === 'Interview' && job.resumeId?.title)
    .reduce((acc: Record<string, number>, job: any) => {
      const key = job.resumeId.title;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0.4 } }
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
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 gap-6 glass-card p-8 rounded-3xl relative overflow-hidden"
      >
        {/* Animated Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#3b82f6]/20 via-[#8b5cf6]/20 to-[#f59e0b]/20 opacity-50 animate-pulse mix-blend-overlay pointer-events-none" style={{ animationDuration: '4s' }} />

        <div className="flex flex-col relative z-10">
          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">Welcome back, {user?.name.split(' ')[0]} ✨</h2>
          <p className="text-gray-300 font-medium">You have <span className="text-[#f59e0b] font-bold">{jobs.filter(j => j.status === 'Interview').length}</span> interviews pending this week. Let's get you hired.</p>
        </div>
        <div className="flex items-center gap-4 relative z-10">
          <MagneticButton to="/ats-scan" className="glass-card px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-white/10 transition-colors border-white/20">
            <Sparkles size={16} className="text-[#8b5cf6]" />
            <span>Direct ATS Scan</span>
          </MagneticButton>
          <MagneticButton to="/jobs" className="glass-card px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-white/10 transition-colors border-white/20">
            <span>Job Tracker</span>
          </MagneticButton>
          <MagneticButton to="/resume/builder" className="bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] text-white px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:shadow-[0_0_30px_rgba(139,92,246,0.6)] transition-all">
            <Plus size={16} />
            <span>Create Resume</span>
          </MagneticButton>
        </div>
      </motion.header>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10"
      >
        {stats.map((stat, idx) => (
          <motion.div key={idx} variants={itemVariants}>
            <TiltCard className="p-6 flex flex-col justify-center items-center h-full border-t border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 text-center">{stat.label}</span>
              <span className={`text-4xl font-extrabold ${stat.color} ${stat.glow} text-shadow-sm`}>
                <CountUp end={stat.value} duration={2} />
              </span>
            </TiltCard>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Resumes Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-8 glass-card rounded-3xl p-8 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#3b82f6]/20 flex items-center justify-center text-[#3b82f6] shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                <FileText size={20} />
              </div>
              My Resumes
            </h3>
            <MagneticButton to="/resume/builder" className="text-sm font-bold text-[#3b82f6] hover:text-[#60a5fa] flex items-center gap-1 transition-colors">
              <Plus size={16} /> New
            </MagneticButton>
          </div>

          {resumes.length === 0 ? (
            <div className="bg-[#1e293b]/50 p-10 rounded-2xl border border-dashed border-white/20 text-center flex-1 flex flex-col justify-center items-center backdrop-blur-sm">
              <FileText size={48} className="text-gray-500 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No resumes yet</h3>
              <p className="text-gray-400 mb-6 max-w-sm">Create your first ATS-friendly resume and start landing interviews.</p>
              <Link to="/resume/builder" className="px-6 py-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-xl text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all flex items-center gap-2">
                <Sparkles size={16} /> Build Resume
              </Link>
            </div>
          ) : (
            <div className="space-y-4 flex-1">
              <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid sm:grid-cols-2 gap-4">
                {resumes.map(resume => (
                  <motion.div key={resume._id} variants={itemVariants}>
                    <ResumeCard
                      resume={resume}
                      onDeleted={(id: string) => setResumes(resumes.filter(r => r._id !== id))}
                      onDuplicated={(newResume: any) => setResumes([newResume, ...resumes])}
                      onRenamed={(updatedResume: any) => setResumes(resumes.map(r => r._id === updatedResume._id ? updatedResume : r))}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </div>
          )}
        </motion.div>

        {/* Recent Jobs Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-4 glass-card rounded-3xl p-8 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#f59e0b]/20 flex items-center justify-center text-[#f59e0b] shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                <Briefcase size={20} />
              </div>
              Activity
            </h3>
            <MagneticButton to="/jobs" className="text-sm border border-white/10 px-3 py-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
              View All
            </MagneticButton>
          </div>

          <div className="flex-1 overflow-hidden">
            {recentJobs.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm bg-[#1e293b]/50 rounded-2xl border border-dashed border-white/20 h-full flex flex-col items-center justify-center backdrop-blur-sm">
                <Briefcase size={32} className="opacity-50 mb-3" />
                No applications tracked yet.
                <div className="mt-4">
                  <Link to="/jobs" className="text-[#3b82f6] font-bold hover:underline underline-offset-4 flexItems-center gap-1">
                    Start Tracking <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {recentJobs.map((job, i) => (
                  <motion.div
                    key={job._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + (i * 0.1) }}
                    className="p-5 bg-white/5 border border-white/10 hover:border-white/20 rounded-2xl relative overflow-hidden transition-all hover:bg-white/10 group cursor-pointer"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#3b82f6] opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-bold text-white tracking-wide">{job.company}</span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-md font-black tracking-wider uppercase border ${job.status === 'Applied' ? 'bg-[#3b82f6]/20 text-[#60a5fa] border-[#3b82f6]/30' :
                          job.status === 'Interview' ? 'bg-[#f59e0b]/20 text-[#fcd34d] border-[#f59e0b]/30' :
                            job.status === 'Offer' ? 'bg-[#10b981]/20 text-[#34d399] border-[#10b981]/30' :
                              job.status === 'Rejected' ? 'bg-[#ef4444]/20 text-[#f87171] border-[#ef4444]/30' :
                                'bg-white/10 text-white border-white/20'
                        }`}>
                        {job.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 font-medium">{job.jobTitle}</div>
                    {job.resumeId?.title && (
                      <div className="text-[10px] text-[#f59e0b] mt-1 font-semibold">Resume: {job.resumeId.title}</div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          {Object.keys(interviewByResume).length > 0 && (
            <div className="mt-6 pt-4 border-t border-white/10">
              <h4 className="text-xs uppercase tracking-wider text-gray-400 mb-2">Interview wins by resume</h4>
              <div className="space-y-1">
                {(Object.entries(interviewByResume) as [string, number][]).map(([resumeTitle, count]) => (
                  <div key={resumeTitle} className="text-xs text-gray-300 flex justify-between">
                    <span>{resumeTitle}</span>
                    <span className="text-[#f59e0b] font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
