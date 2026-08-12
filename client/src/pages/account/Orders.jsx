import { Link } from 'react-router-dom';
import { useMyOrders } from '@/hooks/useOrders';
import { PageLoader, EmptyState, Badge, Pagination } from '@/components/ui';
import { currency, formatDate } from '@/lib/format';
import { useState } from 'react';

const statusColor = {
  pending: 'yellow', confirmed: 'blue', processing: 'blue',
  shipped: 'blue', delivered: 'green', cancelled: 'red', returned: 'red',
};

export default function Orders() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMyOrders({ page, limit: 10 });

  if (isLoading) return <PageLoader />;
  if (!data || data.items.length === 0) {
    return <EmptyState title="No orders yet" description="When you place an order it will appear here."
      action={<Link className="btn-primary" to="/shop">Shop now</Link>} />;
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">My orders</h1>
      <div className="space-y-4">
        {data.items.map((order) => (
          <Link key={order._id} to={`/account/orders/${order._id}`} className="card block p-5 hover:border-brand-400">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="text-sm text-brand-500">{formatDate(order.createdAt)} · {order.items.length} item(s)</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge color={statusColor[order.status]}>{order.status}</Badge>
                <span className="font-semibold">{currency(order.pricing.total)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <Pagination meta={data.meta} onChange={setPage} />
    </div>
  );
}
