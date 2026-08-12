import { useState } from 'react';
import toast from 'react-hot-toast';
import { useCoupons, useCreateCoupon, useDeleteCoupon } from '@/hooks/useAdmin';
import { PageLoader, EmptyState, Badge } from '@/components/ui';
import { currency, formatDate } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';

const emptyCoupon = {
  code: '', type: 'percentage', value: '', minOrderAmount: '',
  maxDiscount: '', usageLimit: '', perUserLimit: '', expiresAt: '',
};

export default function AdminCoupons() {
  const { data: coupons, isLoading } = useCoupons();
  const createCoupon = useCreateCoupon();
  const deleteCoupon = useDeleteCoupon();
  const [form, setForm] = useState(emptyCoupon);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      code: form.code.toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : 0,
      maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
      perUserLimit: form.perUserLimit ? Number(form.perUserLimit) : undefined,
      expiresAt: form.expiresAt || undefined,
    };
    createCoupon.mutate(payload, {
      onSuccess: () => { toast.success('Coupon created'); setForm(emptyCoupon); },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  const onDelete = (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    deleteCoupon.mutate(id, {
      onSuccess: () => toast.success('Coupon deleted'),
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Coupons</h1>

      <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label">Code</label>
          <input className="input uppercase" required value={form.code} onChange={(e) => setField('code', e.target.value)} />
        </div>
        <div>
          <label className="label">Type</label>
          <select className="input" value={form.type} onChange={(e) => setField('type', e.target.value)}>
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>
        <div>
          <label className="label">Value</label>
          <input className="input" type="number" step="0.01" required value={form.value} onChange={(e) => setField('value', e.target.value)} />
        </div>
        <div>
          <label className="label">Min order</label>
          <input className="input" type="number" step="0.01" value={form.minOrderAmount} onChange={(e) => setField('minOrderAmount', e.target.value)} />
        </div>
        <div>
          <label className="label">Max discount</label>
          <input className="input" type="number" step="0.01" value={form.maxDiscount} onChange={(e) => setField('maxDiscount', e.target.value)} />
        </div>
        <div>
          <label className="label">Usage limit</label>
          <input className="input" type="number" value={form.usageLimit} onChange={(e) => setField('usageLimit', e.target.value)} />
        </div>
        <div>
          <label className="label">Per-user limit</label>
          <input className="input" type="number" value={form.perUserLimit} onChange={(e) => setField('perUserLimit', e.target.value)} />
        </div>
        <div>
          <label className="label">Expires at</label>
          <input className="input" type="date" value={form.expiresAt} onChange={(e) => setField('expiresAt', e.target.value)} />
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <button className="btn-primary" disabled={createCoupon.isPending}>
            {createCoupon.isPending ? 'Saving...' : 'Create coupon'}
          </button>
        </div>
      </form>

      {isLoading ? <PageLoader /> : !coupons || coupons.length === 0 ? (
        <EmptyState title="No coupons yet" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-brand-100 dark:border-brand-700">
          <table className="min-w-full divide-y divide-brand-100 text-sm dark:divide-brand-700">
            <thead className="bg-brand-50 text-left dark:bg-brand-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-4 py-3 font-semibold">Discount</th>
                <th className="px-4 py-3 font-semibold">Min order</th>
                <th className="px-4 py-3 font-semibold">Used</th>
                <th className="px-4 py-3 font-semibold">Expires</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100 dark:divide-brand-700">
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3 font-mono font-semibold">{c.code}</td>
                  <td className="px-4 py-3">{c.type === 'percentage' ? `${c.value}%` : currency(c.value)}</td>
                  <td className="px-4 py-3">{c.minOrderAmount ? currency(c.minOrderAmount) : '—'}</td>
                  <td className="px-4 py-3">{c.usedCount || 0}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td>
                  <td className="px-4 py-3">{c.expiresAt ? formatDate(c.expiresAt) : 'No expiry'}</td>
                  <td className="px-4 py-3"><Badge color={c.isActive ? 'green' : 'red'}>{c.isActive ? 'active' : 'inactive'}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-sm text-red-600 hover:underline" onClick={() => onDelete(c._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
