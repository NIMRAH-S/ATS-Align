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
        <Link to="/login" className="inline-block px-5 py-2 rounded-lg bg-[#3b82f6] text-white font-semibold">
          Go to login
        </Link>
      </div>
    </div>
  );
}
