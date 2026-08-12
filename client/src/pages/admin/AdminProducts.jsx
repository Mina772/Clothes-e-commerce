import { useState } from 'react';
import toast from 'react-hot-toast';
import { useProducts, useCategories, useBrands } from '@/hooks/useCatalog';
import { useCreateProduct, useDeleteProduct } from '@/hooks/useAdmin';
import { PageLoader, Pagination, EmptyState, Badge } from '@/components/ui';
import { currency } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';

const emptyProduct = {
  title: '', description: '', basePrice: '', category: '', brand: '',
  gender: 'unisex', images: '', variants: [{ sku: '', size: '', color: '', stock: '', price: '' }],
};

export default function AdminProducts() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const { data, isLoading } = useProducts({ page, limit: 12, ...(search ? { search } : {}) });
  const { data: categories } = useCategories();
  const { data: brands } = useBrands();
  const createProduct = useCreateProduct();
  const deleteProduct = useDeleteProduct();

  const [form, setForm] = useState(emptyProduct);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setVariant = (idx, key, value) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v, i) => (i === idx ? { ...v, [key]: value } : v)) }));
  const addVariant = () =>
    setForm((f) => ({ ...f, variants: [...f.variants, { sku: '', size: '', color: '', stock: '', price: '' }] }));

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      basePrice: Number(form.basePrice),
      category: form.category,
      brand: form.brand || undefined,
      gender: form.gender,
      images: form.images.split(',').map((s) => s.trim()).filter(Boolean).map((url) => ({ url })),
      variants: form.variants.map((v) => ({
        sku: v.sku, size: v.size, color: v.color,
        stock: Number(v.stock) || 0, price: v.price ? Number(v.price) : undefined,
      })),
    };
    createProduct.mutate(payload, {
      onSuccess: () => { toast.success('Product created'); setForm(emptyProduct); setShowForm(false); },
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  const onDelete = (id) => {
    if (!window.confirm('Delete this product?')) return;
    deleteProduct.mutate(id, {
      onSuccess: () => toast.success('Product deleted'),
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <div className="flex gap-2">
          <input className="input max-w-[220px]" placeholder="Search..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <button className="btn-primary whitespace-nowrap" onClick={() => setShowForm((s) => !s)}>
            {showForm ? 'Close' : 'New product'}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Title</label>
              <input className="input" required value={form.title} onChange={(e) => setField('title', e.target.value)} />
            </div>
            <div>
              <label className="label">Base price</label>
              <input className="input" type="number" step="0.01" required value={form.basePrice} onChange={(e) => setField('basePrice', e.target.value)} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" required value={form.category} onChange={(e) => setField('category', e.target.value)}>
                <option value="">Select...</option>
                {(categories || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Brand</label>
              <select className="input" value={form.brand} onChange={(e) => setField('brand', e.target.value)}>
                <option value="">None</option>
                {(brands || []).map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Gender</label>
              <select className="input" value={form.gender} onChange={(e) => setField('gender', e.target.value)}>
                {['men', 'women', 'unisex', 'kids'].map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Image URLs (comma separated)</label>
              <input className="input" value={form.images} onChange={(e) => setField('images', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} required value={form.description} onChange={(e) => setField('description', e.target.value)} />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="label mb-0">Variants</label>
              <button type="button" className="text-sm text-brand-500 hover:underline" onClick={addVariant}>+ Add variant</button>
            </div>
            <div className="space-y-2">
              {form.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <input className="input" placeholder="SKU" value={v.sku} onChange={(e) => setVariant(idx, 'sku', e.target.value)} />
                  <input className="input" placeholder="Size" value={v.size} onChange={(e) => setVariant(idx, 'size', e.target.value)} />
                  <input className="input" placeholder="Color" value={v.color} onChange={(e) => setVariant(idx, 'color', e.target.value)} />
                  <input className="input" type="number" placeholder="Stock" value={v.stock} onChange={(e) => setVariant(idx, 'stock', e.target.value)} />
                  <input className="input" type="number" step="0.01" placeholder="Price" value={v.price} onChange={(e) => setVariant(idx, 'price', e.target.value)} />
                </div>
              ))}
            </div>
          </div>

          <button className="btn-primary" disabled={createProduct.isPending}>
            {createProduct.isPending ? 'Saving...' : 'Create product'}
          </button>
        </form>
      )}

      {isLoading ? <PageLoader /> : !data || data.items.length === 0 ? (
        <EmptyState title="No products found" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-brand-100 dark:border-brand-700">
          <table className="min-w-full divide-y divide-brand-100 text-sm dark:divide-brand-700">
            <thead className="bg-brand-50 text-left dark:bg-brand-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100 dark:divide-brand-700">
              {data.items.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]?.url} alt={p.title} className="h-12 w-10 rounded object-cover" />
                      <span className="font-medium">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{currency(p.basePrice)}</td>
                  <td className="px-4 py-3">{p.totalStock ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Badge color={p.isActive ? 'green' : 'red'}>{p.isActive ? 'active' : 'inactive'}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-sm text-red-600 hover:underline" onClick={() => onDelete(p._id)}>Delete</button>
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
