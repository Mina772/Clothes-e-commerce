import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts, useCategories, useBrands } from '@/hooks/useCatalog';
import ProductCard from '@/components/ProductCard';
import { ProductCardSkeleton, Pagination, EmptyState } from '@/components/ui';

const SORTS = [
  { value: '-createdAt', label: 'Newest' },
  { value: 'basePrice', label: 'Price: Low to High' },
  { value: '-basePrice', label: 'Price: High to Low' },
  { value: '-ratingsAverage', label: 'Top rated' },
  { value: '-soldCount', label: 'Best selling' },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const { data: categories } = useCategories();
  const { data: brands } = useBrands();

  const query = useMemo(() => {
    const q = {};
    params.forEach((value, key) => { q[key] = value; });
    q.page = q.page || 1;
    q.limit = 12;
    return q;
  }, [params]);

  const { data, isLoading, isError } = useProducts(query);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setParams(next);
  };

  const onPage = (page) => {
    const next = new URLSearchParams(params);
    next.set('page', String(page));
    setParams(next);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      {/* Filters */}
      <aside className="space-y-6">
        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-400">Gender</h3>
          <div className="space-y-1">
            {['men', 'women', 'kids', 'unisex'].map((g) => (
              <button
                key={g}
                onClick={() => setParam('gender', params.get('gender') === g ? '' : g)}
                className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm capitalize ${
                  params.get('gender') === g ? 'bg-brand-900 text-white dark:bg-white dark:text-brand-900' : 'hover:bg-brand-100 dark:hover:bg-brand-800'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-400">Category</h3>
          <select className="input" value={params.get('category') || ''} onChange={(e) => setParam('category', e.target.value)}>
            <option value="">All categories</option>
            {(categories || []).map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-400">Brand</h3>
          <select className="input" value={params.get('brand') || ''} onChange={(e) => setParam('brand', e.target.value)}>
            <option value="">All brands</option>
            {(brands || []).map((b) => (
              <option key={b._id} value={b._id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-400">Max price</h3>
          <input
            type="number"
            min="0"
            placeholder="e.g. 100"
            className="input"
            defaultValue={params.get('basePrice__lte') || ''}
            onBlur={(e) => setParam('basePrice__lte', e.target.value)}
          />
        </div>

        <button className="btn-outline w-full" onClick={() => setParams(new URLSearchParams())}>
          Clear filters
        </button>
      </aside>

      {/* Results */}
      <section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-brand-500">
            {data ? `${data.meta.total} products` : 'Loading...'}
            {params.get('search') && <> for “{params.get('search')}”</>}
          </p>
          <select className="input max-w-[220px]" value={params.get('sort') || '-createdAt'} onChange={(e) => setParam('sort', e.target.value)}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        {isError ? (
          <EmptyState title="Could not load products" description="Please try again later." />
        ) : isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState title="No products found" description="Try adjusting your filters." />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {data.items.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
            <Pagination meta={data.meta} onChange={onPage} />
          </>
        )}
      </section>
    </div>
  );
}
