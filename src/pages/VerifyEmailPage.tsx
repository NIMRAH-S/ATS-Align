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
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email...');

  useEffect(() => {
    const token = searchParams.get('token');
    const verify = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Verification token is missing.');
        return;
      }
      try {
        const res = await api.post('/auth/verify-email', { token });
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully.');
      } catch (error: any) {
        setStatus('error');
        setMessage(error.response?.data?.message || 'Verification failed.');
      }
    };
    verify();
  }, [searchParams]);

  return (
    <div className="flex-1 flex items-center justify-center p-6 relative z-10">
      <div className="glass-card w-full max-w-md p-8 rounded-2xl">
        <h1 className="text-2xl font-bold text-white mb-3">Email verification</h1>
        <p className={`text-sm mb-6 ${status === 'success' ? 'text-green-400' : status === 'error' ? 'text-red-400' : 'text-gray-300'}`}>
          {message}
        </p>
        {status === 'error' && (
          <div className="mb-4 space-y-3">
            <ResendForm />
          </div>
        )}
        <Link to="/login" className="inline-block px-5 py-2 rounded-lg bg-[#3b82f6] text-white font-semibold">
          Go to login
        </Link>
      </div>
    </div>
  );
}

function ResendForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await api.post('/auth/resend-verification', { email });
    } catch (_) {}
    setSent(true);
    setLoading(false);
  };

  if (sent) return <p className="text-green-400 text-sm">New verification link sent. Check your inbox.</p>;

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
      <p className="text-xs text-gray-400 mb-3">Token expired? Enter your email to get a new link:</p>
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#3b82f6]"
        />
        <button
          onClick={handleResend}
          disabled={loading || !email.trim()}
          className="px-4 py-2 bg-[#3b82f6] text-white rounded-lg text-sm font-bold disabled:opacity-50"
        >
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}