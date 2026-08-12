import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  useCart, useUpdateCartItem, useRemoveCartItem, useApplyCoupon, useRemoveCoupon, useClearCart,
} from '@/hooks/useCart';
import { PageLoader, EmptyState } from '@/components/ui';
import { currency } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';

export default function Cart() {
  const navigate = useNavigate();
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();
  const applyCoupon = useApplyCoupon();
  const removeCoupon = useRemoveCoupon();
  const [code, setCode] = useState('');

  if (isLoading) return <PageLoader />;
  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Browse our collections and add your favorite pieces."
        action={<Link className="btn-primary" to="/shop">Start shopping</Link>}
      />
    );
  }

  const onApply = () => {
    applyCoupon.mutate(code.toUpperCase(), {
      onSuccess: () => toast.success('Coupon applied'),
      onError: (e) => toast.error(getErrorMessage(e)),
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Shopping cart</h1>
          <button className="text-sm text-red-600 hover:underline" onClick={() => clearCart.mutate()}>
            Clear cart
          </button>
        </div>

        {cart.items.map((item) => (
          <div key={item._id} className="card flex gap-4 p-4">
            <img src={item.image} alt={item.title} className="h-28 w-24 rounded-lg object-cover" />
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-medium">{item.title}</h3>
                  <p className="text-sm text-brand-500">{item.size} · {item.color}</p>
                  <p className="text-xs text-brand-400">SKU: {item.sku}</p>
                </div>
                <button className="text-brand-400 hover:text-red-500" onClick={() => removeItem.mutate(item._id)} aria-label="Remove">✕</button>
              </div>
              <div className="mt-auto flex items-center justify-between">
                <div className="inline-flex items-center rounded-lg border border-brand-200 dark:border-brand-600">
                  <button className="px-3 py-1.5" onClick={() => item.quantity > 1 && updateItem.mutate({ itemId: item._id, quantity: item.quantity - 1 })}>−</button>
                  <span className="w-8 text-center text-sm">{item.quantity}</span>
                  <button className="px-3 py-1.5" onClick={() => updateItem.mutate({ itemId: item._id, quantity: item.quantity + 1 })}>+</button>
                </div>
                <span className="font-semibold">{currency(item.price * item.quantity)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <aside className="card h-fit space-y-4 p-6">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <div className="flex justify-between text-sm">
          <span className="text-brand-500">Subtotal</span>
          <span>{currency(cart.subtotal)}</span>
        </div>
        {cart.coupon && cart.coupon.code ? (
          <div className="flex justify-between text-sm text-green-600">
            <span>Coupon {cart.coupon.code}</span>
            <button className="underline" onClick={() => removeCoupon.mutate()}>−{currency(cart.discount)} · remove</button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input className="input" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="btn-outline" onClick={onApply} disabled={!code || applyCoupon.isPending}>Apply</button>
          </div>
        )}
        <div className="flex justify-between border-t border-brand-100 pt-4 text-lg font-bold dark:border-brand-700">
          <span>Total</span>
          <span>{currency(cart.total)}</span>
        </div>
        <button className="btn-primary w-full py-3" onClick={() => navigate('/checkout')}>
          Proceed to checkout
        </button>
        <p className="text-center text-xs text-brand-400">Shipping &amp; taxes calculated at checkout</p>
      </aside>
    </div>
  );
}
