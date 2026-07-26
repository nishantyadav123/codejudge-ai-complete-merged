import { FiBookmark, FiTrash2, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';
import { getLanguage } from '../../utils/constants.js';

const scoreClasses = (score) => {
  if (score === null || score === undefined) return 'bg-slate-100 text-slate-400 dark:bg-slate-800';
  if (score >= 80) return 'bg-accent-50 text-accent-600 dark:bg-accent-500/10 dark:text-accent-400';
  if (score >= 50) return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
  return 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400';
};

const ExecutionBadge = ({ status }) => {
  if (!status) return null;
  const isAccepted = status.toLowerCase().includes('accepted');
  const Icon = isAccepted ? FiCheckCircle : FiXCircle;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-md ${
        isAccepted
          ? 'text-accent-600 bg-accent-50 dark:bg-accent-500/10 dark:text-accent-400'
          : 'text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400'
      }`}
    >
      <Icon size={11} />
      {status}
    </span>
  );
};

export default function AnalysisCard({ analysis, onOpen, onToggleBookmark, onDelete }) {
  const language = getLanguage(analysis.language);

  return (
    <div className="glass-card p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
      <button
        onClick={() => onOpen(analysis)}
        className="flex-1 min-w-0 flex items-center gap-4 text-left"
      >
        <div
          className={`shrink-0 h-11 w-11 rounded-xl flex items-center justify-center text-sm font-bold font-display ${scoreClasses(
            analysis.review?.score
          )}`}
        >
          {analysis.review?.score ?? '—'}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
            {analysis.title}
          </p>
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mt-1">
            <span className="text-xs text-slate-400 capitalize">{language.label}</span>
            <span className="text-xs text-slate-300 dark:text-slate-600">·</span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <FiClock size={11} />
              {new Date(analysis.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <ExecutionBadge status={analysis.execution?.status} />
          </div>
        </div>
      </button>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onToggleBookmark(analysis._id)}
          className={`h-9 w-9 flex items-center justify-center rounded-lg transition-colors ${
            analysis.isBookmarked
              ? 'text-primary-600 bg-primary-50 dark:bg-primary-500/10'
              : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          aria-label={analysis.isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          title={analysis.isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
        >
          <FiBookmark size={16} className={analysis.isBookmarked ? 'fill-current' : ''} />
        </button>
        <button
          onClick={() => onDelete(analysis)}
          className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10 transition-colors"
          aria-label="Delete analysis"
          title="Delete analysis"
        >
          <FiTrash2 size={16} />
        </button>
      </div>
    </div>
  );
}
