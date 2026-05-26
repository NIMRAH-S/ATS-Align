import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Calendar, Edit2, Save, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

export default function Profile() {
  const { user } = useContext(AuthContext as any);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/me');
      setProfile(res.data);
      setEditName(res.data.name);
    } catch (error) {
      console.error('Failed to fetch profile', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateName = async () => {
    if (!editName.trim()) {
      return toast.error('Name cannot be empty');
    }
    
    try {
      const res = await api.put('/auth/me', { name: editName });
      setProfile(res.data);
      setIsEditing(false);
      toast.success('Profile updated');
      
      // Also update local storage so navbar reflects name change on next render
      const localUser = JSON.parse(localStorage.getItem('user') || 'null');
      if (localUser) {
        localStorage.setItem('user', JSON.stringify({ ...localUser, name: res.data.name }));
      }
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (loading || !profile) {
    return <div className="p-8 flex justify-center items-center h-[60vh]"><Loader2 className="animate-spin text-[#8b5cf6]" size={40} /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10 w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl border border-white/10 overflow-hidden relative shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
      >
        {/* Banner */}
        <div className="h-40 relative overflow-hidden bg-[#1e293b]">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#3b82f6]/40 via-[#8b5cf6]/40 to-[#ec4899]/40" />
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-[#f59e0b]/40 rounded-full blur-[80px]" />
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-[#3b82f6]/40 rounded-full blur-[60px]" />
        </div>

        <div className="px-8 pb-10">
          <div className="relative flex justify-between items-end -mt-16 mb-8">
            <div className="w-32 h-32 rounded-2xl border-4 border-[#0f172a] bg-[#1e293b] overflow-hidden shadow-[0_0_30px_rgba(59,130,246,0.3)] flex items-center justify-center relative z-10 group">
              {profile.picture ? (
                <img src={profile.picture} alt={profile.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
              ) : (
                <User size={56} className="text-[#3b82f6]/50" />
              )}
            </div>
            
            <AnimatePresence>
              {!isEditing && (
                <motion.button 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-sm font-bold text-white transition-all shadow-lg active:scale-95"
                >
                  <Edit2 size={16} className="text-[#8b5cf6]" /> Edit Profile
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          
          {isEditing ? (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-8 flex gap-3 max-w-md items-center"
            >
              <input 
                type="text" 
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="flex-1 px-4 py-3 bg-white/5 border border-[#8b5cf6]/50 rounded-xl focus:outline-none focus:border-[#8b5cf6] focus:ring-1 focus:ring-[#8b5cf6] text-white font-bold text-lg transition-all"
                autoFocus
              />
              <button onClick={handleUpdateName} className="p-3 bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white rounded-xl hover:shadow-[0_0_15px_rgba(139,92,246,0.5)] transition-all active:scale-95">
                <Save size={20} />
              </button>
              <button onClick={() => setIsEditing(false)} className="p-3 bg-white/5 border border-white/10 text-gray-400 rounded-xl hover:bg-white/10 hover:text-white transition-all active:scale-95">
                <X size={20} />
              </button>
            </motion.div>
          ) : (
            <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">{profile.name}</h1>
          )}
          
          <div className="flex flex-col gap-5 mt-8">
            <div className="flex items-center gap-4 text-gray-300 bg-white/5 p-4 rounded-xl border border-white/5">
              <div className="p-2 bg-[#f59e0b]/10 rounded-lg text-[#f59e0b]">
                <Mail size={20} />
              </div>
              <span className="font-medium">{profile.email}</span>
            </div>
            
            <div className="flex items-center gap-4 text-gray-300 bg-white/5 p-4 rounded-xl border border-white/5">
              <div className="p-2 bg-[#3b82f6]/10 rounded-lg text-[#3b82f6]">
                <Calendar size={20} />
              </div>
              <span className="font-medium">Member since {new Date(profile.createdAt).toLocaleDateString()}</span>
            </div>
            
            <div className="flex items-center mt-2">
              {profile.googleId && (
                <div className="inline-flex items-center px-4 py-2 bg-[#10b981]/10 text-[#10b981] rounded-lg text-sm font-bold border border-[#10b981]/20 w-fit gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
                  Linked with Google
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
