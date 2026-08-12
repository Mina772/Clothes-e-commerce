import { NavLink, Outlet, Link } from 'react-router-dom';
import { classNames } from '@/lib/format';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/coupons', label: 'Coupons' },
  { to: '/admin/users', label: 'Users' },
];

export default function AdminLayout() {
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <aside className="h-max rounded-2xl border border-brand-100 bg-white p-3 dark:border-brand-700 dark:bg-brand-800">
        <Link to="/" className="mb-3 block px-3 text-sm font-semibold text-brand-500 hover:underline">← Storefront</Link>
        <nav className="space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                classNames(
                  'block rounded-lg px-3 py-2 text-sm font-medium',
                  isActive
                    ? 'bg-brand-900 text-white dark:bg-white dark:text-brand-900'
                    : 'text-brand-600 hover:bg-brand-50 dark:text-brand-200 dark:hover:bg-brand-700',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
