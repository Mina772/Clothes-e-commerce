import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAdminOrders, useUpdateOrderStatus } from '@/hooks/useAdmin';
import { PageLoader, Badge, Pagination, EmptyState } from '@/components/ui';
import { currency, formatDate } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, isLoading } = useAdminOrders({ page, limit: 15, ...(status ? { status } : {}) });
  const updateStatus = useUpdateOrderStatus();

  const onChange = (id, newStatus) => {
    updateStatus.mutate({ id, status: newStatus }, {
      onSuccess: () => toast.success('Order status updated'),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select className="input max-w-[200px]" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {isLoading ? <PageLoader /> : !data || data.items.length === 0 ? (
        <EmptyState title="No orders found" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-brand-100 dark:border-brand-700">
          <table className="min-w-full divide-y divide-brand-100 text-sm dark:divide-brand-700">
            <thead className="bg-brand-50 text-left dark:bg-brand-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Order</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100 dark:divide-brand-700">
              {data.items.map((o) => (
                <tr key={o._id}>
                  <td className="px-4 py-3 font-medium">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-brand-500">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3">{currency(o.pricing.total)}</td>
                  <td className="px-4 py-3"><Badge color={o.paymentStatus === 'paid' ? 'green' : 'yellow'}>{o.paymentStatus}</Badge></td>
                  <td className="px-4 py-3">
                    <select
                      className="input py-1 text-xs"
                      value={o.status}
                      onChange={(e) => onChange(o._id, e.target.value)}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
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
