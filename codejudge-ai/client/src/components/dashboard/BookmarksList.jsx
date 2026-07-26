import { FiBookmark } from 'react-icons/fi';
import EmptyState from '../ui/EmptyState.jsx';

export default function BookmarksList({ bookmarks }) {
  return (
    <div className="glass-card p-5">
      <h3 className="font-semibold font-display text-slate-800 dark:text-slate-100 mb-4">
        Bookmarks
      </h3>

      {bookmarks.length === 0 ? (
        <EmptyState
          icon={FiBookmark}
          title="Nothing bookmarked yet"
          description="Save analyses you want to revisit — handy before interviews."
        />
      ) : (
        <ul className="space-y-2">
          {bookmarks.map((b) => (
            <li
              key={b._id}
              className="flex items-center justify-between text-sm px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <span className="truncate text-slate-700 dark:text-slate-200">{b.title}</span>
              <span className="text-xs text-slate-400 capitalize shrink-0 ml-2">
                {b.language}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
