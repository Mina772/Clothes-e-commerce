import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useLogin } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui';
import { getErrorMessage } from '@/lib/axios';
import AuthShell from '@/pages/auth/AuthShell';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = (values) => {
    login.mutate(values, {
      onSuccess: () => {
        toast.success('Welcome back!');
        navigate(location.state && location.state.from ? location.state.from : '/');
      },
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  return (
    <AuthShell title="Sign in" subtitle="Welcome back to Fashion Store">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" {...register('email')} />
          {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" {...register('password')} />
          {errors.password && <span className="text-xs text-red-500">{errors.password.message}</span>}
        </div>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm text-brand-500 hover:underline">Forgot password?</Link>
        </div>
        <button className="btn-primary w-full py-3" disabled={login.isPending}>
          {login.isPending ? <Spinner /> : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-brand-500">
        Don&apos;t have an account? <Link to="/register" className="font-semibold text-brand-900 hover:underline dark:text-white">Create one</Link>
      </p>
      <div className="mt-4 rounded-lg bg-brand-50 p-3 text-xs text-brand-500 dark:bg-brand-800">
        Demo: admin@fashionstore.com / Admin@1234 · customer@fashionstore.com / Customer@1234
      </div>
    </AuthShell>
  );
}
