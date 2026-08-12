import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useOrder, useCancelOrder } from '@/hooks/useOrders';
import { PageLoader, EmptyState, Badge } from '@/components/ui';
import { currency, formatDateTime } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';

const statusColor = {
  pending: 'yellow', confirmed: 'blue', processing: 'blue',
  shipped: 'blue', delivered: 'green', cancelled: 'red', returned: 'red',
};

export default function OrderDetail() {
  const { id } = useParams();
  const { data: order, isLoading } = useOrder(id);
  const cancel = useCancelOrder();

  if (isLoading) return <PageLoader />;
  if (!order) return <EmptyState title="Order not found" action={<Link className="btn-primary" to="/account/orders">Back to orders</Link>} />;

  const canCancel = ['pending', 'confirmed'].includes(order.status);

  const onCancel = () => {
    cancel.mutate(order._id, {
      onSuccess: () => toast.success('Order cancelled'),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  const p = order.pricing;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/account/orders" className="text-sm text-brand-500 hover:underline">← All orders</Link>
          <h1 className="mt-1 text-2xl font-bold">{order.orderNumber}</h1>
          <p className="text-sm text-brand-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge color={statusColor[order.status]}>{order.status}</Badge>
          <Badge color={order.paymentStatus === 'paid' ? 'green' : 'yellow'}>{order.paymentStatus}</Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card divide-y divide-brand-100 p-0 dark:divide-brand-700">
          {order.items.map((i, idx) => (
            <div key={idx} className="flex gap-4 p-4">
              <img src={i.image} alt={i.title} className="h-20 w-16 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="font-medium">{i.title}</p>
                <p className="text-sm text-brand-500">{i.size} · {i.color} · Qty {i.quantity}</p>
              </div>
              <span className="font-semibold">{currency(i.price * i.quantity)}</span>
            </div>
          ))}
        </section>

        <aside className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-3 font-semibold">Summary</h2>
            <Row label="Subtotal" value={currency(p.subtotal)} />
            {p.discount > 0 && <Row label="Discount" value={`−${currency(p.discount)}`} />}
            <Row label="Shipping" value={p.shipping === 0 ? 'Free' : currency(p.shipping)} />
            <Row label="Tax" value={currency(p.tax)} />
            <div className="mt-2 flex justify-between border-t border-brand-100 pt-2 font-bold dark:border-brand-700">
              <span>Total</span><span>{currency(p.total)}</span>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="mb-2 font-semibold">Shipping to</h2>
            <p className="text-sm text-brand-500">
              {order.shippingAddress.fullName}<br />
              {order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
              {order.shippingAddress.country}
            </p>
            {order.tracking && order.tracking.trackingNumber && (
              <p className="mt-2 text-sm">Tracking: <strong>{order.tracking.carrier} {order.tracking.trackingNumber}</strong></p>
            )}
          </div>

          {canCancel && (
            <button className="btn-outline w-full text-red-600" onClick={onCancel} disabled={cancel.isPending}>
              Cancel order
            </button>
          )}
        </aside>
      </div>

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">Order timeline</h2>
        <ol className="space-y-3">
          {order.statusHistory.map((h, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-1 h-2.5 w-2.5 rounded-full bg-brand-400" />
              <div>
                <p className="font-medium capitalize">{h.status}</p>
                <p className="text-xs text-brand-400">{formatDateTime(h.at)}{h.note ? ` · ${h.note}` : ''}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-brand-500">{label}</span>
      <span>{value}</span>
    </div>
  );
}
