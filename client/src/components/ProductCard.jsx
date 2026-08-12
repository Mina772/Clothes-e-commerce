import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Price, Rating } from '@/components/ui';
import { useToggleWishlist, useWishlist } from '@/hooks/useWishlist';
import { selectAuth } from '@/features/auth/authSlice';

export default function ProductCard({ product }) {
  const { isAuthenticated } = useSelector(selectAuth);
  const { data: wishlist } = useWishlist();
  const toggle = useToggleWishlist();

  const inWishlist = Array.isArray(wishlist) && wishlist.some((p) => p._id === product._id);
  const image = product.images && product.images[0] ? product.images[0].url : '';

  const onWishlist = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to save items');
      return;
    }
    toggle.mutate(
      { productId: product._id, inWishlist },
      {
        onSuccess: () => toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist'),
        onError: () => toast.error('Could not update wishlist'),
      },
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card group overflow-hidden"
    >
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-brand-50 dark:bg-brand-900">
          {image ? (
            <img
              src={image}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-brand-300">No image</div>
          )}
          {product.discountPercent > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
              -{product.discountPercent}%
            </span>
          )}
          <button
            type="button"
            onClick={onWishlist}
            aria-label="Toggle wishlist"
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brand-700 shadow hover:text-red-500 dark:bg-brand-800/90 dark:text-brand-100"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z" />
            </svg>
          </button>
        </div>
        <div className="p-4">
          <p className="mb-1 text-xs uppercase tracking-wide text-brand-400">
            {product.brand ? product.brand.name : product.gender}
          </p>
          <h3 className="line-clamp-1 font-medium">{product.title}</h3>
          <div className="mt-1"><Rating value={product.ratingsAverage} count={product.ratingsCount} /></div>
          <div className="mt-2">
            <Price base={product.basePrice} discountPercent={product.discountPercent} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
