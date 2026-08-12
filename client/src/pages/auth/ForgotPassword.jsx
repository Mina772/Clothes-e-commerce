import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useForgotPassword } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui';
import { getErrorMessage } from '@/lib/axios';
import AuthShell from '@/pages/auth/AuthShell';

export default function ForgotPassword() {
  const forgot = useForgotPassword();
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = (values) => {
    forgot.mutate(values, {
      onSuccess: (d) => { toast.success(d.message || 'Check your email'); reset(); },
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  return (
    <AuthShell title="Forgot password" subtitle="We'll email you a reset link">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" {...register('email', { required: true })} />
        </div>
        <button className="btn-primary w-full py-3" disabled={forgot.isPending}>
          {forgot.isPending ? <Spinner /> : 'Send reset link'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-brand-500">
        <Link to="/login" className="font-semibold text-brand-900 hover:underline dark:text-white">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
