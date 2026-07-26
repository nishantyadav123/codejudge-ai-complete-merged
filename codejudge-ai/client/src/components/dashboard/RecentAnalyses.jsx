import { Link } from 'react-router-dom';
import { FiBookmark, FiCode } from 'react-icons/fi';
import EmptyState from '../ui/EmptyState.jsx';

const scoreClasses = (score) => {
  if (score === null || score === undefined) return 'bg-slate-100 text-slate-400 dark:bg-slate-800';
  if (score >= 80) return 'bg-accent-50 text-accent-600 dark:bg-accent-500/10 dark:text-accent-400';
  if (score >= 50) return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
  return 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400';
};

export default function RecentAnalyses({ analyses }) {
  return (
    <div className="glass-card p-5">
      <h3 className="font-semibold font-display text-slate-800 dark:text-slate-100 mb-4">
        Recent Analyses
      </h3>

      {analyses.length === 0 ? (
        <EmptyState
          icon={FiCode}
          title="No analyses yet"
          description="Run and analyze some code in the editor to see your history here."
          action={
            <Link to="/editor" className="btn-primary text-sm">
              Open Code Editor
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {analyses.map((a) => (
            <li key={a._id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                  {a.title}
                </p>
                <p className="text-xs text-slate-400 capitalize">
                  {a.language} · {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {a.isBookmarked && <FiBookmark size={14} className="text-primary-500" />}
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full ${scoreClasses(
                    a.review?.score
                  )}`}
                >
                  {a.review?.score ?? '—'}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
