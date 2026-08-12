import { classNames, currency } from '@/lib/format';

export function Spinner({ className = 'h-5 w-5' }) {
  return (
    <svg className={classNames('animate-spin text-current', className)} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
    </svg>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner className="h-8 w-8 text-brand-500" />
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={classNames('skeleton', className)} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="aspect-[3/4] w-full" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 py-16 text-center dark:border-brand-700">
      <div className="mb-3 text-4xl">🛍️</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-brand-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Badge({ children, color = 'gray' }) {
  const colors = {
    gray: 'bg-brand-100 text-brand-700 dark:bg-brand-700 dark:text-brand-100',
    green: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    red: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    yellow: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  };
  return (
    <span className={classNames('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', colors[color] || colors.gray)}>
      {children}
    </span>
  );
}

export function Rating({ value = 0, count }) {
  const full = Math.round(value);
  return (
    <div className="flex items-center gap-1 text-amber-500">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={classNames('h-4 w-4', i <= full ? 'fill-current' : 'fill-brand-200 dark:fill-brand-600')}>
          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
        </svg>
      ))}
      {typeof count === 'number' && <span className="ml-1 text-xs text-brand-500">({count})</span>}
    </div>
  );
}

export function Price({ base, discountPercent = 0, className = '' }) {
  const final = discountPercent ? base * (1 - discountPercent / 100) : base;
  return (
    <span className={classNames('flex items-baseline gap-2', className)}>
      <span className="font-semibold">{currency(final)}</span>
      {discountPercent > 0 && (
        <>
          <span className="text-sm text-brand-400 line-through">{currency(base)}</span>
          <span className="text-xs font-semibold text-green-600">-{discountPercent}%</span>
        </>
      )}
    </span>
  );
}

export function Pagination({ meta, onChange }) {
  if (!meta || meta.totalPages <= 1) return null;
  const { page, totalPages } = meta;
  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <button className="btn-outline" disabled={!meta.hasPrevPage} onClick={() => onChange(page - 1)}>
        Prev
      </button>
      <span className="px-3 text-sm text-brand-500">
        Page {page} of {totalPages}
      </span>
      <button className="btn-outline" disabled={!meta.hasNextPage} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}
