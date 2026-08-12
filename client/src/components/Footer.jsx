import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-100 bg-brand-50 dark:border-brand-800 dark:bg-brand-900">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold">FASHION<span className="text-brand-400">STORE</span></p>
          <p className="mt-2 max-w-xs text-sm text-brand-500">
            Premium clothing & accessories. Curated collections for every season.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-400">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/shop?gender=men" className="hover:text-brand-500">Men</Link></li>
            <li><Link to="/shop?gender=women" className="hover:text-brand-500">Women</Link></li>
            <li><Link to="/shop?gender=kids" className="hover:text-brand-500">Kids</Link></li>
            <li><Link to="/shop" className="hover:text-brand-500">All products</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-400">Account</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/account/orders" className="hover:text-brand-500">Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-brand-500">Wishlist</Link></li>
            <li><Link to="/account/profile" className="hover:text-brand-500">Profile</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-400">Help</h4>
          <ul className="space-y-2 text-sm text-brand-500">
            <li>Shipping &amp; Returns</li>
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-100 py-4 text-center text-xs text-brand-400 dark:border-brand-800">
        © {new Date().getFullYear()} Fashion Store. Built with the MERN stack.
      </div>
    </footer>
  );
}
