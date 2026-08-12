import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="card p-8"
      >
        <Link to="/" className="mb-6 block text-center text-lg font-extrabold">
          FASHION<span className="text-brand-400">STORE</span>
        </Link>
        <h1 className="text-center text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mb-6 mt-1 text-center text-sm text-brand-500">{subtitle}</p>}
        {children}
      </motion.div>
    </div>
  );
}
