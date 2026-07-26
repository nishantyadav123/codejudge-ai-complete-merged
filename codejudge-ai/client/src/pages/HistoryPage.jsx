import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiSearch,
  FiBookmark,
  FiTrash2,
  FiClock,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
} from 'react-icons/fi';
import useHistory from '../hooks/useHistory.js';
import { LANGUAGES } from '../utils/constants.js';
import EmptyState from '../components/ui/EmptyState.jsx';
import reportService from '../services/reportService.js';

const scoreTone = (score) => {
  if (score === null || score === undefined) return 'bg-slate-100 text-slate-400 dark:bg-slate-800';
  if (score >= 80) return 'bg-accent-50 text-accent-600 dark:bg-accent-500/10 dark:text-accent-400';
  if (score >= 50) return 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400';
  return 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400';
};

export default function HistoryPage() {
  const {
    history,
    page,
    setPage,
    totalPages,
    totalResults,
    language,
    setLanguage,
    bookmarkedOnly,
    setBookmarkedOnly,
    search,
    setSearch,
    sort,
    setSort,
    loading,
    error,
    refetch,
    remove,
    toggleBookmark,
  } = useHistory();

  const handleDelete = (id, title) => {
    if (window.confirm(`Delete "${title}" from your history? This can't be undone.`)) {
      remove(id);
    }
  };

  const [downloadingId, setDownloadingId] = useState(null);

  const handleDownload = async (item) => {
    if (downloadingId) return;
    setDownloadingId(item._id);
    try {
      const filenameHint = (item.title || 'codejudge-report')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60);
      await reportService.downloadReport(item._id, filenameHint || 'codejudge-report');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not generate the PDF report');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">History</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Every AI review you've run, searchable and bookmarkable.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title..."
            className="input-field !pl-9 text-sm"
          />
        </div>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="input-field !py-2 !w-auto text-sm"
        >
          <option value="">All languages</option>
          {LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="input-field !py-2 !w-auto text-sm"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="scoreHigh">Highest score</option>
          <option value="scoreLow">Lowest score</option>
        </select>

        <button
          onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
          className={`inline-flex items-center gap-1.5 text-sm font-medium rounded-lg px-3 py-2 transition-colors ${
            bookmarkedOnly
              ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FiBookmark size={15} />
          Bookmarked
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="glass-card p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulseSlow" />
          ))}
        </div>
      ) : error ? (
        <div className="glass-card p-10 text-center">
          <p className="text-slate-500 dark:text-slate-400 mb-4">{error}</p>
          <button onClick={refetch} className="btn-primary">
            Try again
          </button>
        </div>
      ) : history.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={FiClock}
            title="No analyses yet"
            description={
              search || language || bookmarkedOnly
                ? 'No results match your current filters.'
                : 'Run and analyze some code in the editor — it will show up here.'
            }
            action={
              <Link to="/editor" className="btn-primary text-sm">
                Open Code Editor
              </Link>
            }
          />
        </div>
      ) : (
        <div className="glass-card divide-y divide-slate-100 dark:divide-slate-800">
          {history.map((item) => (
            <div key={item._id} className="p-4 flex items-center gap-3">
              <Link to={`/history/${item._id}`} className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                  {item.title}
                </p>
                <p className="text-xs text-slate-400 capitalize mt-0.5">
                  {item.language} · {new Date(item.createdAt).toLocaleString()}
                  {item.execution?.status && ` · ${item.execution.status}`}
                </p>
              </Link>

              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${scoreTone(
                  item.review?.score
                )}`}
              >
                {item.review?.score ?? '—'}
              </span>

              <button
                onClick={() => handleDownload(item)}
                disabled={downloadingId === item._id}
                title="Download PDF report"
                className="shrink-0 p-2 rounded-lg text-slate-300 hover:text-primary-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FiDownload size={16} />
              </button>

              <button
                onClick={() => toggleBookmark(item._id)}
                title={item.isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                className={`shrink-0 p-2 rounded-lg transition-colors ${
                  item.isBookmarked
                    ? 'text-primary-500'
                    : 'text-slate-300 hover:text-slate-500 dark:hover:text-slate-300'
                }`}
              >
                <FiBookmark size={16} className={item.isBookmarked ? 'fill-current' : ''} />
              </button>

              <button
                onClick={() => handleDelete(item._id, item.title)}
                title="Delete"
                className="shrink-0 p-2 rounded-lg text-slate-300 hover:text-rose-500 transition-colors"
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalResults > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>
            Page {page} of {totalPages} · {totalResults} total
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page <= 1}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page >= totalPages}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
