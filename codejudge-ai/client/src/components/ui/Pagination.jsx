import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

/**
 * Simple numbered pager with a sliding window of page buttons — keeps
 * the row short even with dozens of pages (e.g. `1 … 4 5 [6] 7 8 … 20`).
 */
export default function Pagination({ page, pages, total, onPageChange }) {
  if (pages <= 1) return null;

  const windowSize = 1;
  const pageNumbers = [];
  for (let p = 1; p <= pages; p += 1) {
    const withinWindow = Math.abs(p - page) <= windowSize;
    if (p === 1 || p === pages || withinWindow) {
      pageNumbers.push(p);
    } else if (pageNumbers[pageNumbers.length - 1] !== '...') {
      pageNumbers.push('...');
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 flex-wrap pt-2">
      <p className="text-xs text-slate-400">
        Page {page} of {pages} · {total} total
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <FiChevronLeft size={16} />
        </button>

        {pageNumbers.map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} className="px-1.5 text-slate-400 text-sm">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`h-8 min-w-8 px-2 rounded-lg text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === pages}
          className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <FiChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
