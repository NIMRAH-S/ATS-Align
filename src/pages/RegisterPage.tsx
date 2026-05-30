import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import ThreeDResumeMockup from '../components/ThreeDResumeMockup';
import { toast } from 'react-hot-toast';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    cases: false,
    number: false,
    special: false,
  });
  const [loading, setLoading] = useState(false);
  const [errorShake, setErrorShake] = useState(false);
  const { register, googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const calculateStrength = (pass: string) => {
    const criteria = {
      length: pass.length >= 8,
      cases: /[A-Z]/.test(pass) && /[a-z]/.test(pass),
      number: /[0-9]/.test(pass),
      special: /[^A-Za-z0-9]/.test(pass),
    };

    setPasswordCriteria(criteria);

    const strength = Object.values(criteria).reduce((total, ok) => total + (ok ? 1 : 0), 0);
    return Math.min(strength, 4);
  };

  const getPasswordLabel = (score: number) => {
    switch (score) {
      case 0:
        return 'Very Weak';
      case 1:
        return 'Weak';
      case 2:
        return 'Fair';
      case 3:
        return 'Good';
      case 4:
        return 'Strong';
      default:
        return 'Very Weak';
    }
  };

  const getPasswordHint = () => {
    if (passwordCriteria.length && passwordCriteria.cases && passwordCriteria.number && passwordCriteria.special) {
      return 'Your password is strong. Great work.';
    }

    const missing = [];
    if (!passwordCriteria.length) missing.push('use at least 8 characters');
    if (!passwordCriteria.cases) missing.push('include both uppercase and lowercase letters');
    if (!passwordCriteria.number) missing.push('add a number');
    if (!passwordCriteria.special) missing.push('add a special character');

    if (passwordStrength <= 1) {
      return `Try to ${missing.join(', ')}.`;
    }

    if (passwordStrength === 2) {
      return `Good start. To reach Good/Strong, ${missing.join(', ')}.`;
    }

    if (passwordStrength === 3) {
      return `Almost there. ${missing.join(', ')}.`;
    }

    return 'Keep going to make your password even more secure.';
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
    setPasswordStrength(calculateStrength(val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const success = await register(name, email, password);
    setLoading(false);
    if (success) {
      navigate('/login', {
        state: {
          message: 'A verification email has been sent. Please check your inbox and click the link to verify your account.',
        },
      });
    } else {
      setErrorShake(true);
      setTimeout(() => setErrorShake(false), 500);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    const success = await googleLogin(credentialResponse.credential);
    if (success) {
      navigate('/dashboard');
    } else {
      toast.error('Google Sign In Failed');
    }
  };

  return (
    <div className="flex-1 flex w-full relative z-10 min-h-[calc(100vh-64px)] overflow-hidden">
      {/* 3D Scene Left Half */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative bg-gradient-to-br from-transparent to-[#3b82f6]/10">
        <ThreeDResumeMockup />
        <div className="absolute bottom-10 left-10 text-left">
          <h2 className="text-3xl font-bold mb-2">Build Your Future.</h2>
          <p className="text-gray-400">Join ATS Align and land your dream job faster.</p>
        </div>
      </div>

      {/* Form Right Half */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg h-96 bg-[#3b82f6]/20 blur-[100px] rounded-full pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="glass-card p-10 rounded-3xl relative z-10 w-full">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white tracking-tight mb-2">Create Account</h2>
              <p className="text-gray-400 text-sm">Start building your next career move</p>
            </div>

            <motion.form 
              onSubmit={handleSubmit} 
              className="space-y-5"
              animate={errorShake ? { x: [-10, 10, -10, 10, 0] } : {}}
              transition={{ duration: 0.4 }}
            >
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                <div className="relative group">
                  <input 
                    type="text" 
                    required 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-white transition-all peer"
                    placeholder="John Doe"
                  />
                  <div className="absolute inset-0 rounded-xl border border-[#3b82f6] opacity-0 peer-focus:opacity-100 peer-focus:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all pointer-events-none" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email address</label>
                <div className="relative group">
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-white transition-all peer"
                    placeholder="you@example.com"
                  />
                  <div className="absolute inset-0 rounded-xl border border-[#8b5cf6] opacity-0 peer-focus:opacity-100 peer-focus:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all pointer-events-none" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                <div className="relative group">
                  <input 
                    type="password" 
                    required 
                    value={password}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none text-white transition-all peer"
                    placeholder="••••••••"
                  />
                  <div className="absolute inset-0 rounded-xl border border-[#f59e0b] opacity-0 peer-focus:opacity-100 peer-focus:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all pointer-events-none" />
                </div>
                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <div className="mt-3">
                    <div className="flex gap-1 h-1.5 w-full rounded-full overflow-hidden bg-white/10">
                      <div className={`h-full flex-1 transition-all duration-300 ${passwordStrength >= 1 ? (passwordStrength < 2 ? 'bg-red-500' : passwordStrength < 3 ? 'bg-yellow-500' : passwordStrength < 4 ? 'bg-blue-500' : 'bg-green-500') : 'bg-red-500'}`} />
                      <div className={`h-full flex-1 transition-all duration-300 ${passwordStrength >= 2 ? (passwordStrength < 3 ? 'bg-yellow-500' : passwordStrength < 4 ? 'bg-blue-500' : 'bg-green-500') : 'bg-transparent'}`} />
                      <div className={`h-full flex-1 transition-all duration-300 ${passwordStrength >= 3 ? (passwordStrength < 4 ? 'bg-blue-500' : 'bg-green-500') : 'bg-transparent'}`} />
                      <div className={`h-full flex-1 transition-all duration-300 ${passwordStrength >= 4 ? 'bg-green-500' : 'bg-transparent'}`} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                      <span>{getPasswordLabel(passwordStrength)}</span>
                      <span>{getPasswordHint()}</span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 text-xs">
                      <div className={`rounded-2xl px-3 py-2 ${passwordCriteria.length ? 'bg-green-500/10 text-green-200' : 'bg-red-500/10 text-red-200'}`}>
                        {passwordCriteria.length ? '✓' : '✗'} Use at least 8 characters
                      </div>
                      <div className={`rounded-2xl px-3 py-2 ${passwordCriteria.cases ? 'bg-green-500/10 text-green-200' : 'bg-red-500/10 text-red-200'}`}>
                        {passwordCriteria.cases ? '✓' : '✗'} Include both uppercase and lowercase letters
                      </div>
                      <div className={`rounded-2xl px-3 py-2 ${passwordCriteria.number ? 'bg-green-500/10 text-green-200' : 'bg-red-500/10 text-red-200'}`}>
                        {passwordCriteria.number ? '✓' : '✗'} Add at least one number
                      </div>
                      <div className={`rounded-2xl px-3 py-2 ${passwordCriteria.special ? 'bg-green-500/10 text-green-200' : 'bg-red-500/10 text-red-200'}`}>
                        {passwordCriteria.special ? '✓' : '✗'} Add at least one symbol (e.g. !@#$%)
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <button 
                type="submit" 
                disabled={loading || passwordStrength < 2}
                className="relative overflow-hidden w-full py-3.5 bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <span className="relative z-10">{loading ? 'Creating Account...' : 'Create Account'}</span>
                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </button>
            </motion.form>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-transparent text-gray-500 glass-card rounded-full pb-0.5">Or continue with</span>
                </div>
              </div>

              <div className="mt-6 flex justify-center relative z-20 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] rounded-md transition-shadow">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error('Google Sign In Failed')}
                  use_fedcm_for_prompt={true}
                  theme="filled_black"
                  shape="rectangular"
                />
              </div>
            </div>

            <p className="mt-8 text-center text-sm text-gray-400">
              Already have an account? <Link to="/login" className="font-medium text-[#f59e0b] hover:text-[#fbbf24] hover:underline underline-offset-4">Sign in</Link>
            </p>
          </div>
        </motion.div>
      </div>

      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
