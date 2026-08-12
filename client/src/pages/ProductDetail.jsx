import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { useProduct, useProductReviews, useCreateReview } from '@/hooks/useCatalog';
import { useAddToCart } from '@/hooks/useCart';
import { PageLoader, Price, Rating, EmptyState, Spinner } from '@/components/ui';
import { getErrorMessage } from '@/lib/axios';
import { formatDate, currency } from '@/lib/format';
import { selectAuth } from '@/features/auth/authSlice';

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: product, isLoading } = useProduct(slug);
  const { isAuthenticated } = useSelector(selectAuth);
  const addToCart = useAddToCart();

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);

  if (isLoading) return <PageLoader />;
  if (!product) return <EmptyState title="Product not found" action={<Link className="btn-primary" to="/shop">Back to shop</Link>} />;

  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const colors = [...new Set(product.variants.map((v) => v.color))];
  const selectedVariant = product.variants.find(
    (v) => (!size || v.size === size) && (!color || v.color === color),
  );

  const onAdd = () => {
    if (!isAuthenticated) return toast.error('Please sign in to add to cart');
    const variant = product.variants.find((v) => v.size === size && v.color === color);
    if (!variant) return toast.error('Please select size and color');
    return addToCart.mutate(
      { productId: product._id, variantId: variant._id, quantity: qty },
      {
        onSuccess: () => toast.success('Added to cart'),
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    );
  };

  return (
    <div className="space-y-16">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-brand-50 dark:bg-brand-800">
            {product.images[activeImage] ? (
              <img src={product.images[activeImage].url} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-brand-300">No image</div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img.url}
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-16 overflow-hidden rounded-lg border-2 ${i === activeImage ? 'border-brand-900 dark:border-white' : 'border-transparent'}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.brand && <p className="text-sm uppercase tracking-wide text-brand-400">{product.brand.name}</p>}
          <h1 className="mt-1 text-3xl font-bold">{product.title}</h1>
          <div className="mt-2"><Rating value={product.ratingsAverage} count={product.ratingsCount} /></div>
          <div className="mt-4 text-2xl">
            <Price base={product.basePrice} discountPercent={product.discountPercent} />
          </div>
          <p className="mt-4 leading-relaxed text-brand-600 dark:text-brand-300">{product.description}</p>

          <div className="mt-6">
            <p className="label">Size</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`h-10 min-w-[3rem] rounded-lg border px-3 text-sm font-medium ${size === s ? 'border-brand-900 bg-brand-900 text-white dark:border-white dark:bg-white dark:text-brand-900' : 'border-brand-200 dark:border-brand-600'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="label">Color</p>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-10 rounded-lg border px-3 text-sm font-medium ${color === c ? 'border-brand-900 bg-brand-900 text-white dark:border-white dark:bg-white dark:text-brand-900' : 'border-brand-200 dark:border-brand-600'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="label">Quantity</p>
            <div className="inline-flex items-center rounded-lg border border-brand-200 dark:border-brand-600">
              <button className="px-3 py-2" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span className="w-10 text-center">{qty}</span>
              <button className="px-3 py-2" onClick={() => setQty((q) => q + 1)}>+</button>
            </div>
            {selectedVariant && (
              <span className="ml-3 text-sm text-brand-500">
                {selectedVariant.stock > 0 ? `${selectedVariant.stock} in stock` : 'Out of stock'}
              </span>
            )}
          </div>

          <button className="btn-primary mt-6 w-full py-3" onClick={onAdd} disabled={addToCart.isPending}>
            {addToCart.isPending ? <Spinner /> : 'Add to cart'}
          </button>
        </div>
      </div>

      <Reviews productId={product._id} />
    </div>
  );
}

function Reviews({ productId }) {
  const { data } = useProductReviews(productId);
  const { isAuthenticated } = useSelector(selectAuth);
  const createReview = useCreateReview();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [title, setTitle] = useState('');

  const submit = (e) => {
    e.preventDefault();
    createReview.mutate(
      { product: productId, rating, title, comment },
      {
        onSuccess: () => { toast.success('Review submitted'); setComment(''); setTitle(''); },
        onError: (err) => toast.error(getErrorMessage(err)),
      },
    );
  };

  return (
    <section>
      <h2 className="mb-6 text-2xl font-bold">Customer reviews</h2>
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {data && data.items.length > 0 ? (
            data.items.map((r) => (
              <div key={r._id} className="card p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{r.user ? r.user.name : 'Anonymous'}</span>
                  <span className="text-xs text-brand-400">{formatDate(r.createdAt)}</span>
                </div>
                <div className="mt-1"><Rating value={r.rating} /></div>
                {r.title && <p className="mt-2 font-medium">{r.title}</p>}
                <p className="mt-1 text-sm text-brand-600 dark:text-brand-300">{r.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-brand-500">No reviews yet. Be the first!</p>
          )}
        </div>

        {isAuthenticated && (
          <form onSubmit={submit} className="card h-fit space-y-3 p-5">
            <h3 className="font-semibold">Write a review</h3>
            <div>
              <p className="label">Rating</p>
              <select className="input" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
              </select>
            </div>
            <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea className="input" rows="3" placeholder="Share your thoughts" value={comment} onChange={(e) => setComment(e.target.value)} />
            <button className="btn-primary w-full" disabled={createReview.isPending}>Submit review</button>
          </form>
        )}
      </div>
    </section>
  );
}
