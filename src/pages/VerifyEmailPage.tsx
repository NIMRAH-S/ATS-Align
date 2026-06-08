// import React, { useEffect, useState } from 'react';
// import { Link, useSearchParams } from 'react-router-dom';
// import api from '../api/axios';

// export default function VerifyEmailPage() {
//   const [searchParams] = useSearchParams();
//   const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
//   const [message, setMessage] = useState('Verifying your email...');

//   useEffect(() => {
//     const token = searchParams.get('token');
//     const verify = async () => {
//       if (!token) {
//         setStatus('error');
//         setMessage('Verification token is missing.');
//         return;
//       }

//       try {
//         const res = await api.post('/auth/verify-email', { token });
//         setStatus('success');
//         setMessage(res.data.message || 'Email verified successfully.');
//       } catch (error: any) {
//         setStatus('error');
//         setMessage(error.response?.data?.message || 'Verification failed.');
//       }
//     };
//     verify();
//   }, [searchParams]);

//   return (
//     <div className="flex-1 flex items-center justify-center p-6 relative z-10">
//       <div className="glass-card w-full max-w-md p-8 rounded-2xl">
//         <h1 className="text-2xl font-bold text-white mb-3">Email verification</h1>
//         <p className={`text-sm mb-6 ${status === 'success' ? 'text-green-400' : status === 'error' ? 'text-red-400' : 'text-gray-300'}`}>
//           {message}
//         </p>
//         <Link to="/login" className="inline-block px-5 py-2 rounded-lg bg-[#3b82f6] text-white font-semibold">
//           Go to login
//         </Link>
//       </div>
//     </div>
//   );
// }



import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2, Mail } from 'lucide-react';
import api from '../api/axios';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email...');
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  useEffect(() => {
    const token = searchParams.get('token');
    const verify = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Verification token is missing from the link.');
        return;
      }
      try {
        const res = await api.post('/auth/verify-email', { token });
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
        // Auto-redirect to login after 3 seconds on success
        setTimeout(() => navigate('/login', {
          state: { message: 'Email verified! You can now log in.' }
        }), 3000);
      } catch (error: any) {
        setStatus('error');
        setMessage(error.response?.data?.message || 'Verification failed. The link may have expired.');
      }
    };
    verify();
  }, [searchParams, navigate]);

  const handleResend = async () => {
    if (!resendEmail.trim()) return;
    setResending(true);
    try {
      await api.post('/auth/resend-verification', { email: resendEmail });
      setResent(true);
    } catch (error: any) {
      setResent(true); // Show success anyway (security — don't reveal if email exists)
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 relative z-10 min-h-[80vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8 rounded-3xl border border-white/10"
      >
        {/* Icon */}
        <div className="flex justify-center mb-6">
          {status === 'loading' && (
            <div className="w-16 h-16 rounded-full bg-[#3b82f6]/20 flex items-center justify-center">
              <Loader2 className="animate-spin text-[#3b82f6]" size={32} />
            </div>
          )}
          {status === 'success' && (
            <div className="w-16 h-16 rounded-full bg-[#10b981]/20 flex items-center justify-center">
              <CheckCircle className="text-[#10b981]" size={32} />
            </div>
          )}
          {status === 'error' && (
            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
              <XCircle className="text-red-400" size={32} />
            </div>
          )}
        </div>

        <h1 className="text-2xl font-bold text-white mb-2 text-center">Email Verification</h1>

        <p className={`text-sm mb-6 text-center leading-relaxed ${
          status === 'success' ? 'text-[#10b981]' :
          status === 'error' ? 'text-red-400' :
          'text-gray-300'
        }`}>
          {message}
        </p>

        {status === 'success' && (
          <div className="text-center">
            <p className="text-xs text-gray-400 mb-4">Redirecting to login in 3 seconds...</p>
            <Link
              to="/login"
              className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] text-white font-bold transition-all hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]"
            >
              Go to Login
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <Link
              to="/login"
              className="block text-center px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-bold hover:bg-white/20 transition-all"
            >
              Back to Login
            </Link>

            {/* Resend verification email */}
            {!resent ? (
              <div className="pt-4 border-t border-white/10">
                <p className="text-xs text-gray-400 mb-3 text-center">
                  Token expired? Get a new verification link:
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#3b82f6]"
                  />
                  <button
                    onClick={handleResend}
                    disabled={resending || !resendEmail.trim()}
                    className="px-4 py-2 bg-[#3b82f6] text-white rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-[#2563eb] transition-colors flex items-center gap-1"
                  >
                    {resending ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
                    {resending ? '...' : 'Send'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-4 border-t border-white/10 text-center">
                <p className="text-sm text-[#10b981] font-medium">
                  ✓ If that email exists, a new link has been sent. Check your inbox.
                </p>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}