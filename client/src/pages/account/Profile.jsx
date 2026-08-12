import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { selectUser } from '@/features/auth/authSlice';
import { useUpdateProfile } from '@/hooks/useProfile';
import { useChangePassword } from '@/hooks/useAuth';
import { Spinner, Badge } from '@/components/ui';
import { getErrorMessage } from '@/lib/axios';

export default function Profile() {
  const user = useSelector(selectUser);
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm({ defaultValues: { name: user?.name, phone: user?.phone } });
  const pwForm = useForm();

  const onProfile = (values) => {
    updateProfile.mutate(values, {
      onSuccess: () => toast.success('Profile updated'),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  const onPassword = (values) => {
    changePassword.mutate(values, {
      onSuccess: () => { toast.success('Password changed. Please sign in again.'); pwForm.reset(); },
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-brand-900 text-xl font-bold text-white dark:bg-white dark:text-brand-900">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user?.name}</h1>
          <p className="text-sm text-brand-500">{user?.email}</p>
          <div className="mt-1 flex gap-2">
            <Badge color="blue">{user?.role}</Badge>
            {user?.isEmailVerified ? <Badge color="green">Verified</Badge> : <Badge color="yellow">Unverified</Badge>}
          </div>
        </div>
      </div>

      <section className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Personal information</h2>
        <form onSubmit={profileForm.handleSubmit(onProfile)} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Name</label>
            <input className="input" {...profileForm.register('name', { required: true })} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" {...profileForm.register('phone')} />
          </div>
          <div className="sm:col-span-2">
            <button className="btn-primary" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? <Spinner /> : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 text-lg font-semibold">Change password</h2>
        <form onSubmit={pwForm.handleSubmit(onPassword)} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Current password</label>
            <input className="input" type="password" {...pwForm.register('currentPassword', { required: true })} />
          </div>
          <div>
            <label className="label">New password</label>
            <input className="input" type="password" {...pwForm.register('newPassword', { required: true, minLength: 8 })} />
          </div>
          <div className="sm:col-span-2">
            <button className="btn-outline" disabled={changePassword.isPending}>
              {changePassword.isPending ? <Spinner /> : 'Update password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
