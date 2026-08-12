import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useRegister } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui';
import { getErrorMessage } from '@/lib/axios';
import AuthShell from '@/pages/auth/AuthShell';

const schema = z.object({
  name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[a-z]/, 'Add a lowercase letter')
    .regex(/[A-Z]/, 'Add an uppercase letter')
    .regex(/[0-9]/, 'Add a number'),
});

export default function Register() {
  const navigate = useNavigate();
  const registerUser = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = (values) => {
    registerUser.mutate(values, {
      onSuccess: () => { toast.success('Account created! Check your email to verify.'); navigate('/'); },
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  return (
    <AuthShell title="Create account" subtitle="Join Fashion Store today">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <input className="input" {...register('name')} />
          {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
        </div>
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
        <button className="btn-primary w-full py-3" disabled={registerUser.isPending}>
          {registerUser.isPending ? <Spinner /> : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-brand-500">
        Already have an account? <Link to="/login" className="font-semibold text-brand-900 hover:underline dark:text-white">Sign in</Link>
      </p>
    </AuthShell>
  );
}
