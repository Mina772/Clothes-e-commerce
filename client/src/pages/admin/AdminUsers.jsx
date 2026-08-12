import { useState } from 'react';
import toast from 'react-hot-toast';
import { useUsers, useUpdateUserRole, useToggleUserStatus } from '@/hooks/useAdmin';
import { PageLoader, EmptyState, Badge, Pagination } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';

const ROLES = ['customer', 'manager', 'admin'];

export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useUsers({ page, limit: 15, ...(search ? { search } : {}) });
  const updateRole = useUpdateUserRole();
  const toggleStatus = useToggleUserStatus();

  const onRole = (id, role) => {
    updateRole.mutate({ id, role }, {
      onSuccess: () => toast.success('Role updated'),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  const onToggle = (id) => {
    toggleStatus.mutate(id, {
      onSuccess: () => toast.success('User status updated'),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Users</h1>
        <input className="input max-w-[220px]" placeholder="Search..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {isLoading ? <PageLoader /> : !data || data.items.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-brand-100 dark:border-brand-700">
          <table className="min-w-full divide-y divide-brand-100 text-sm dark:divide-brand-700">
            <thead className="bg-brand-50 text-left dark:bg-brand-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100 dark:divide-brand-700">
              {data.items.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-brand-500">{u.email}</td>
                  <td className="px-4 py-3 text-brand-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <select className="input py-1 text-xs" value={u.role} onChange={(e) => onRole(u._id, e.target.value)}>
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'active' : 'blocked'}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-sm text-brand-600 hover:underline dark:text-brand-300" onClick={() => onToggle(u._id)}>
                      {u.isActive ? 'Block' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination meta={data.meta} onChange={setPage} />}
    </div>
  );
}
