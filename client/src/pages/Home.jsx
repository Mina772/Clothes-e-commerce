import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useFeaturedProducts, useCategories } from '@/hooks/useCatalog';
import ProductCard from '@/components/ProductCard';
import { ProductCardSkeleton } from '@/components/ui';

export default function Home() {
  const { data: featured, isLoading } = useFeaturedProducts();
  const { data: categories } = useCategories();

  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl bg-brand-900 text-white">
        <div className="grid items-center gap-8 p-8 md:grid-cols-2 md:p-14">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand-300">New Season 2026</p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              Elevate your everyday style
            </h1>
            <p className="mt-4 max-w-md text-brand-200">
              Discover premium fashion crafted for comfort and confidence. Free shipping on orders over $100.
            </p>
            <div className="mt-8 flex gap-3">
              <Link to="/shop" className="btn bg-white text-brand-900 hover:bg-brand-100">Shop now</Link>
              <Link to="/shop?isFeatured=true" className="btn border border-white/40 text-white hover:bg-white/10">
                Featured
              </Link>
            </div>
          </motion.div>
          <motion.img
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900"
            alt="Fashion hero"
            className="hidden h-80 w-full rounded-2xl object-cover md:block"
          />
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section>
          <h2 className="mb-6 text-2xl font-bold">Shop by category</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c._id}
                to={`/shop?category=${c._id}`}
                className="card flex aspect-square flex-col items-center justify-center gap-2 text-center hover:border-brand-400"
              >
                <span className="text-3xl">👗</span>
                <span className="font-semibold">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      <section>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Featured products</h2>
          <Link to="/shop" className="text-sm font-semibold text-brand-500 hover:underline">View all →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : (featured || []).map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
