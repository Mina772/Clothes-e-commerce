import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectAuth, selectIsAdmin } from '@/features/auth/authSlice';
import { useCart } from '@/hooks/useCart';
import { useLogout } from '@/hooks/useAuth';
import ThemeToggle from '@/components/ThemeToggle';
import { classNames } from '@/lib/format';

const links = [
  { to: '/shop', label: 'Shop' },
  { to: '/shop?gender=men', label: 'Men' },
  { to: '/shop?gender=women', label: 'Women' },
  { to: '/shop?gender=kids', label: 'Kids' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(selectAuth);
  const isAdmin = useSelector(selectIsAdmin);
  const { data: cart } = useCart();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const cartCount = cart ? cart.totalItems : 0;

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/80 backdrop-blur dark:border-brand-800 dark:bg-brand-900/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link to="/" className="text-lg font-extrabold tracking-tight">
          FASHION<span className="text-brand-400">STORE</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.label}
              to={l.to}
              className={({ isActive }) =>
                classNames('text-sm font-medium hover:text-brand-500', isActive && 'text-brand-500')
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={onSearch} className="ml-auto hidden max-w-xs flex-1 md:block">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="input h-10"
          />
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <ThemeToggle />

          <Link to="/wishlist" className="btn-ghost h-10 w-10 !p-0" aria-label="Wishlist">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l9 8.9 8.6-8.9a5.5 5.5 0 000-7.8z" />
            </svg>
          </Link>

          <Link to="/cart" className="relative btn-ghost h-10 w-10 !p-0" aria-label="Cart">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6h15l-1.5 9h-12z" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /><path d="M6 6L5 3H2" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <button className="btn-ghost h-10" onClick={() => setOpen((o) => !o)}>
                {user ? user.name.split(' ')[0] : 'Account'}
              </button>
              {open && (
                <div
                  className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-brand-100 bg-white py-1 shadow-lg dark:border-brand-700 dark:bg-brand-800"
                  onMouseLeave={() => setOpen(false)}
                >
                  <Link to="/account/profile" className="block px-4 py-2 text-sm hover:bg-brand-50 dark:hover:bg-brand-700">Profile</Link>
                  <Link to="/account/orders" className="block px-4 py-2 text-sm hover:bg-brand-50 dark:hover:bg-brand-700">Orders</Link>
                  {isAdmin && (
                    <Link to="/admin" className="block px-4 py-2 text-sm font-semibold hover:bg-brand-50 dark:hover:bg-brand-700">Admin panel</Link>
                  )}
                  <button
                    onClick={() => { logout.mutate(); setOpen(false); navigate('/'); }}
                    className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-brand-50 dark:hover:bg-brand-700"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-primary ml-1 h-10">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
