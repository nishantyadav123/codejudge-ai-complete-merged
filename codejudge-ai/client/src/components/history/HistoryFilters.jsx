import { FiSearch, FiBookmark, FiX } from 'react-icons/fi';
import { LANGUAGES } from '../../utils/constants.js';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'score-high', label: 'Highest score' },
  { value: 'score-low', label: 'Lowest score' },
];

export default function HistoryFilters({ filters, onChange, onClear }) {
  const hasActiveFilters = filters.search || filters.language || filters.bookmarked;

  return (
    <div className="glass-card p-4 flex flex-col md:flex-row md:items-center gap-3">
      <div className="relative flex-1 min-w-0">
        <FiSearch
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search by title..."
          className="input-field pl-10"
        />
      </div>

      <select
        value={filters.language}
        onChange={(e) => onChange({ language: e.target.value })}
        className="input-field md:w-40 capitalize"
      >
        <option value="">All languages</option>
        {LANGUAGES.map((l) => (
          <option key={l.value} value={l.value}>
            {l.label}
          </option>
        ))}
      </select>

      <select
        value={filters.sort}
        onChange={(e) => onChange({ sort: e.target.value })}
        className="input-field md:w-44"
      >
        {SORT_OPTIONS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      <button
        onClick={() => onChange({ bookmarked: !filters.bookmarked })}
        className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium border transition-colors ${
          filters.bookmarked
            ? 'bg-primary-50 border-primary-200 text-primary-700 dark:bg-primary-500/10 dark:border-primary-500/30 dark:text-primary-300'
            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
      >
        <FiBookmark size={14} className={filters.bookmarked ? 'fill-current' : ''} />
        Bookmarked
      </button>

      {hasActiveFilters && (
        <button
          onClick={onClear}
          className="shrink-0 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-2"
        >
          <FiX size={14} />
          Clear
        </button>
      )}
    </div>
  );
}
