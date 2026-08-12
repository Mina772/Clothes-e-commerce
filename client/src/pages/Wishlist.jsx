import { Link } from 'react-router-dom';
import { useWishlist } from '@/hooks/useWishlist';
import ProductCard from '@/components/ProductCard';
import { PageLoader, EmptyState } from '@/components/ui';

export default function Wishlist() {
  const { data: products, isLoading } = useWishlist();

  if (isLoading) return <PageLoader />;
  if (!products || products.length === 0) {
    return (
      <EmptyState
        title="Your wishlist is empty"
        description="Save items you love to find them here later."
        action={<Link className="btn-primary" to="/shop">Discover products</Link>}
      />
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">My wishlist</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </div>
  );
}
