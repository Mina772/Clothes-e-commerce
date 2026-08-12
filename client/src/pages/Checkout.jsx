import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '@/hooks/useCart';
import { useCreateOrder, useConfirmPayment } from '@/hooks/useOrders';
import { PageLoader, EmptyState, Spinner } from '@/components/ui';
import { currency } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';

const FREE_SHIPPING = 100;
const FLAT_SHIPPING = 9.99;
const TAX_RATE = 0.08;

export default function Checkout() {
  const navigate = useNavigate();
  const { data: cart, isLoading } = useCart();
  const createOrder = useCreateOrder();
  const confirmPayment = useConfirmPayment();
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { country: 'US', paymentMethod: 'cod' },
  });

  if (isLoading) return <PageLoader />;
  if (!cart || cart.items.length === 0) {
    return <EmptyState title="Nothing to check out" description="Your cart is empty." />;
  }

  const discount = cart.discount || 0;
  const taxable = cart.subtotal - discount;
  const shipping = taxable >= FREE_SHIPPING ? 0 : FLAT_SHIPPING;
  const tax = Math.round(taxable * TAX_RATE * 100) / 100;
  const total = Math.round((taxable + shipping + tax) * 100) / 100;
  const paymentMethod = watch('paymentMethod');

  const onSubmit = (values) => {
    const { paymentMethod: method, ...address } = values;
    createOrder.mutate(
      { shippingAddress: address, paymentMethod: method, couponCode: cart.coupon ? cart.coupon.code : null },
      {
        onSuccess: (order) => {
          if (method === 'cod') {
            toast.success('Order placed!');
            navigate(`/account/orders/${order._id}`);
          } else {
            // Simulated online-payment confirmation (replace with Stripe/PayPal client SDK).
            confirmPayment.mutate(
              { id: order._id, provider: method, transactionId: `demo_${Date.now()}` },
              {
                onSuccess: () => { toast.success('Payment successful!'); navigate(`/account/orders/${order._id}`); },
                onError: (e) => toast.error(getErrorMessage(e)),
              },
            );
          }
        },
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    );
  };

  const field = (name) => errors[name] && <span className="text-xs text-red-500">{errors[name].message}</span>;
  const busy = createOrder.isPending || confirmPayment.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-8">
        <section className="card p-6">
          <h2 className="mb-4 text-lg font-semibold">Shipping address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Full name</label>
              <input className="input" {...register('fullName', { required: 'Required' })} />
              {field('fullName')}
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" {...register('phone', { required: 'Required' })} />
              {field('phone')}
            </div>
            <div>
              <label className="label">Country</label>
              <input className="input" {...register('country', { required: 'Required' })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address line 1</label>
              <input className="input" {...register('line1', { required: 'Required' })} />
              {field('line1')}
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address line 2 (optional)</label>
              <input className="input" {...register('line2')} />
            </div>
            <div>
              <label className="label">City</label>
              <input className="input" {...register('city', { required: 'Required' })} />
              {field('city')}
            </div>
            <div>
              <label className="label">State</label>
              <input className="input" {...register('state')} />
            </div>
            <div>
              <label className="label">Postal code</label>
              <input className="input" {...register('postalCode', { required: 'Required' })} />
              {field('postalCode')}
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-lg font-semibold">Payment method</h2>
          <div className="space-y-3">
            {[
              { value: 'cod', label: 'Cash on Delivery' },
              { value: 'stripe', label: 'Credit / Debit Card (Stripe)' },
              { value: 'paypal', label: 'PayPal' },
            ].map((m) => (
              <label key={m.value} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${paymentMethod === m.value ? 'border-brand-900 dark:border-white' : 'border-brand-200 dark:border-brand-600'}`}>
                <input type="radio" value={m.value} {...register('paymentMethod')} />
                <span className="font-medium">{m.label}</span>
              </label>
            ))}
          </div>
          {paymentMethod !== 'cod' && (
            <p className="mt-3 text-xs text-brand-400">
              Demo mode: online payment is simulated. Configure Stripe/PayPal keys to enable live processing.
            </p>
          )}
        </section>
      </div>

      <aside className="card h-fit space-y-3 p-6">
        <h2 className="text-lg font-semibold">Summary</h2>
        {cart.items.map((i) => (
          <div key={i._id} className="flex justify-between text-sm">
            <span className="text-brand-500">{i.title} × {i.quantity}</span>
            <span>{currency(i.price * i.quantity)}</span>
          </div>
        ))}
        <div className="border-t border-brand-100 pt-3 dark:border-brand-700" />
        <Row label="Subtotal" value={currency(cart.subtotal)} />
        {discount > 0 && <Row label="Discount" value={`−${currency(discount)}`} green />}
        <Row label="Shipping" value={shipping === 0 ? 'Free' : currency(shipping)} />
        <Row label="Tax (8%)" value={currency(tax)} />
        <div className="flex justify-between border-t border-brand-100 pt-3 text-lg font-bold dark:border-brand-700">
          <span>Total</span><span>{currency(total)}</span>
        </div>
        <button className="btn-primary w-full py-3" disabled={busy}>
          {busy ? <Spinner /> : `Place order · ${currency(total)}`}
        </button>
      </aside>
    </form>
  );
}

function Row({ label, value, green }) {
  return (
    <div className={`flex justify-between text-sm ${green ? 'text-green-600' : ''}`}>
      <span className={green ? '' : 'text-brand-500'}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
