import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useResetPassword } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui';
import { getErrorMessage } from '@/lib/axios';
import AuthShell from '@/pages/auth/AuthShell';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const reset = useResetPassword();
  const token = params.get('token') || '';
  const { register, handleSubmit } = useForm();

  const onSubmit = (values) => {
    reset.mutate(
      { token, password: values.password },
      {
        onSuccess: () => { toast.success('Password reset. Please sign in.'); navigate('/login'); },
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    );
  };

  if (!token) {
    return (
      <AuthShell title="Invalid link" subtitle="This reset link is missing a token">
        <Link to="/forgot-password" className="btn-primary w-full">Request a new link</Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Reset password" subtitle="Choose a new password">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">New password</label>
          <input className="input" type="password" {...register('password', { required: true, minLength: 8 })} />
        </div>
        <button className="btn-primary w-full py-3" disabled={reset.isPending}>
          {reset.isPending ? <Spinner /> : 'Reset password'}
        </button>
      </form>
    </AuthShell>
  );
}
