import { useDashboard, useSalesAnalytics, useTopProducts } from '@/hooks/useAdmin';
import { PageLoader } from '@/components/ui';
import { currency } from '@/lib/format';

function StatCard({ label, value, sub }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-brand-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {sub != null && <p className="mt-1 text-xs text-brand-400">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useDashboard();
  const { data: sales } = useSalesAnalytics(14);
  const { data: top } = useTopProducts();

  if (isLoading) return <PageLoader />;
  const s = data || {};
  const maxRevenue = Math.max(1, ...(sales || []).map((d) => d.revenue));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total revenue" value={currency(s.revenue || 0)} sub={`${s.paidOrders || 0} paid orders`} />
        <StatCard label="Orders" value={s.totalOrders || 0} sub={`AOV ${currency(s.averageOrderValue || 0)}`} />
        <StatCard label="Customers" value={s.customers || 0} />
        <StatCard label="Products" value={s.products || 0} sub={`${s.lowStockVariants || 0} low-stock variants`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Revenue (last 14 days)</h2>
          {sales && sales.length > 0 ? (
            <div className="flex h-40 items-end gap-1">
              {sales.map((d) => (
                <div key={d.date} className="flex flex-1 flex-col items-center gap-1" title={`${d.date}: ${currency(d.revenue)}`}>
                  <div className="w-full rounded-t bg-brand-500" style={{ height: `${(d.revenue / maxRevenue) * 100}%` }} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-brand-400">No sales data yet.</p>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Top products</h2>
          <ul className="space-y-3">
            {(top || []).map((p) => (
              <li key={p._id} className="flex items-center justify-between text-sm">
                <span className="truncate">{p.title}</span>
                <span className="font-medium text-brand-500">{p.soldCount} sold</span>
              </li>
            ))}
            {(!top || top.length === 0) && <li className="text-sm text-brand-400">No data.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
