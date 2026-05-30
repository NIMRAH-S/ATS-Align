import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Briefcase, FileText, TrendingUp, Shield, Activity, Settings, UserCheck, RefreshCw, X, Mail, Calendar, CreditCard, ShieldAlert, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalResumes: 0,
    totalJobs: 0
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setRefreshing(true);
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users/recent')
      ]);
      setStats(statsRes.data);
      setRecentUsers(usersRes.data);
    } catch (error: any) {
      toast.error('Failed to fetch admin data: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSettingsClick = (user: any) => {
    setSelectedUser({ ...user, _id: user._id || user.id });
    setIsModalOpen(true);
  };

  const getSelectedUserId = () => selectedUser?._id || selectedUser?.id;

  const handleUpdatePlan = async (newPlan: string) => {
    const userId = getSelectedUserId();
    if (!userId) return toast.error('Unable to identify selected user.');

    try {
      const res = await api.put(`/admin/users/${userId}/plan`, { plan: newPlan });
      toast.success(`User updated to ${newPlan} plan`);
      setSelectedUser(res.data);
      fetchData(); // Refresh main list and stats
    } catch (error: any) {
      toast.error('Failed to update plan: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleToggleRestriction = async () => {
    const userId = getSelectedUserId();
    if (!userId) return toast.error('Unable to identify selected user.');

    const isRestricted = selectedUser.isRestricted;
    const action = isRestricted ? 'unrestrict' : 'restrict';
    
    if (!window.confirm(`Are you sure you want to ${action} ${selectedUser.name}'s access?`)) {
      return;
    }
    
    try {
      const endpoint = `/admin/users/${userId}/${action}`;
      const res = await api.put(endpoint);
      toast.success(`Account ${action}ed successfully`);
      setSelectedUser(res.data.user);
      fetchData(); // Refresh list
    } catch (error: any) {
      toast.error(`Failed to ${action} account: ` + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteUser = async () => {
    const userId = getSelectedUserId();
    if (!userId) return toast.error('Unable to identify selected user.');

    if (!window.confirm(`Delete ${selectedUser.name}? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted successfully');
      setIsModalOpen(false);
      setSelectedUser(null);
      fetchData();
    } catch (error: any) {
      toast.error('Failed to delete user: ' + (error.response?.data?.message || error.message));
    }
  };

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass-card p-6 rounded-3xl border border-white/10 relative overflow-hidden group"
    >
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${color} opacity-10 group-hover:scale-150 transition-transform duration-500`} />
      <div className="flex items-center justify-between relative z-10">
        <div>
          <p className="text-gray-400 text-sm mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-white">{value}</h3>
        </div>
        <div className={`p-4 rounded-2xl ${color.replace('bg-', 'bg-opacity-20 text-').replace('opacity-10', '')} bg-opacity-20`}>
          <Icon className={color.replace('bg-', 'text-')} size={24} />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="container mx-auto px-4 py-12 relative z-10">
      <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-2"
        >
          <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center border border-amber-500/30">
            <Shield className="text-amber-500" size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight">Admin Portal</h1>
            <p className="text-gray-400">Manage platform resources and monitor user activity.</p>
          </div>
        </motion.div>
        
        <button 
          onClick={fetchData}
          disabled={refreshing}
          className="flex items-center gap-2 px-6 py-3 glass-card rounded-2xl border border-white/10 hover:bg-white/5 transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
          Refresh Data
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} color="bg-blue-500" />
        <StatCard title="Active (24h)" value={stats.activeUsers} icon={Activity} color="bg-green-500" />
        <StatCard title="Resumes Built" value={stats.totalResumes} icon={FileText} color="bg-purple-500" />
        <StatCard title="Jobs Tracked" value={stats.totalJobs} icon={Briefcase} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Users */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-card p-8 rounded-3xl border border-white/10"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <UserCheck className="text-blue-500" size={24} />
              Recent Registrations
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-500 border-b border-white/5">
                  <th className="pb-4 font-medium uppercase text-xs tracking-wider">User</th>
                  <th className="pb-4 font-medium uppercase text-xs tracking-wider">Plan</th>
                  <th className="pb-4 font-medium uppercase text-xs tracking-wider">Joined</th>
                  <th className="pb-4 font-medium uppercase text-xs tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentUsers.length > 0 ? recentUsers.map((u: any) => (
                  <tr key={u._id} className="group hover:bg-white/5 transition-colors">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-sm overflow-hidden">
                          {u.picture ? (
                            <img src={u.picture} alt="" className="w-full h-full object-cover" />
                          ) : (
                            u.name.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="font-semibold">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex flex-col gap-1">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase w-fit ${u.plan === 'pro' ? 'bg-amber-500/20 text-amber-500' : 'bg-gray-500/20 text-gray-500'}`}>
                          {u.plan}
                        </span>
                        {u.isRestricted && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-red-500/20 text-red-500 w-fit">
                            Restricted
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 text-sm text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 text-right">
                      <button 
                        onClick={() => handleSettingsClick(u)}
                        className="p-2 hover:bg-blue-500/20 hover:text-blue-400 rounded-xl transition-all"
                        title="Manage User"
                      >
                        <Settings size={18} className="text-gray-400 group-hover:text-blue-400" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* System Health */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-8 rounded-3xl border border-white/10"
        >
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
            <TrendingUp className="text-green-500" size={24} />
            System Performance
          </h2>

          <div className="space-y-8">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Server Load</span>
                <span className="text-sm font-bold text-green-500">24%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-1/4 rounded-full" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Memory Usage</span>
                <span className="text-sm font-bold text-amber-500">68%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 w-[68%] rounded-full" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Database Requests</span>
                <span className="text-sm font-bold text-blue-500">Good</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[85%] rounded-full" />
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-blue-500/10 rounded-2xl border border-blue-500/20">
            <p className="text-xs text-blue-400 font-bold uppercase tracking-wider mb-2">Notice</p>
            <p className="text-sm text-gray-300">Next scheduled maintenance is on Saturday at 2:00 AM UTC.</p>
          </div>
        </motion.div>
      </div>

      {/* User Management Modal */}
      <AnimatePresence>
        {isModalOpen && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass-card rounded-[2.5rem] border border-white/20 shadow-2xl overflow-hidden z-10"
            >
              <div className="p-8">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold overflow-hidden shadow-lg">
                      {selectedUser.picture ? (
                        <img src={selectedUser.picture} alt="" className="w-full h-full object-cover" />
                      ) : (
                        selectedUser.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">{selectedUser.name}</h2>
                      <p className="text-blue-400 text-sm font-medium">User ID: {selectedUser._id.substring(0, 8)}...</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <X size={20} className="text-gray-400" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                        <Mail size={14} /> Email
                      </div>
                      <p className="text-sm font-medium text-white truncate">{selectedUser.email}</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                        <Calendar size={14} /> Joined
                      </div>
                      <p className="text-sm font-medium text-white">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl border border-white/10">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-gray-300 font-bold">
                        <CreditCard size={18} className="text-blue-400" />
                        Subscription Plan
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${selectedUser.plan === 'pro' ? 'bg-amber-500/20 text-amber-500' : 'bg-gray-500/20 text-gray-400'}`}>
                        {selectedUser.plan}
                      </span>
                    </div>
                    
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleUpdatePlan(selectedUser.plan === 'pro' ? 'free' : 'pro')}
                        className="flex-1 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-all border border-white/10"
                      >
                        Change to {selectedUser.plan === 'pro' ? 'Free' : 'Pro'}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-4">
                    <button 
                      onClick={handleToggleRestriction}
                      className={`w-full py-3.5 rounded-2xl text-sm font-bold transition-all border flex items-center justify-center gap-2 ${
                        selectedUser.isRestricted 
                        ? 'bg-green-500/10 hover:bg-green-500/20 text-green-400 border-green-500/20' 
                        : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20'
                      }`}
                    >
                      {selectedUser.isRestricted ? <UserCheck size={18} /> : <ShieldAlert size={18} />}
                      {selectedUser.isRestricted ? 'Unrestrict Account' : 'Restrict Account'}
                    </button>
                    <button
                      onClick={handleDeleteUser}
                      className="w-full py-3.5 rounded-2xl text-sm font-bold text-white bg-red-500/15 hover:bg-red-500/25 border border-red-500/20 transition-all flex items-center justify-center gap-2"
                    >
                      <Trash2 size={18} />
                      Delete User
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
