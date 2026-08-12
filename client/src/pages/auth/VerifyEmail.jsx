import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useVerifyEmail } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui';
import { getErrorMessage } from '@/lib/axios';
import AuthShell from '@/pages/auth/AuthShell';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const verify = useVerifyEmail();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    const token = params.get('token');
    if (!token || ran.current) { if (!token) setStatus('error'); return; }
    ran.current = true;
    verify.mutate(
      { token },
      {
        onSuccess: () => setStatus('success'),
        onError: (e) => { setStatus('error'); setMessage(getErrorMessage(e)); },
      },
    );
  }, [params, verify]);

  return (
    <AuthShell title="Email verification">
      {status === 'verifying' && (
        <div className="flex flex-col items-center gap-3 py-6">
          <Spinner className="h-8 w-8 text-brand-500" />
          <p className="text-sm text-brand-500">Verifying your email...</p>
        </div>
      )}
      {status === 'success' && (
        <div className="py-6 text-center">
          <p className="text-lg font-semibold text-green-600">✓ Email verified!</p>
          <Link to="/" className="btn-primary mt-4">Continue shopping</Link>
        </div>
      )}
      {status === 'error' && (
        <div className="py-6 text-center">
          <p className="text-lg font-semibold text-red-600">Verification failed</p>
          <p className="mt-1 text-sm text-brand-500">{message || 'The link is invalid or expired.'}</p>
          <Link to="/" className="btn-outline mt-4">Back home</Link>
        </div>
      )}
    </AuthShell>
  );
}
