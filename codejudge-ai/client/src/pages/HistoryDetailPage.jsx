import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiBookmark, FiTrash2, FiCode, FiDownload } from 'react-icons/fi';
import historyService from '../services/historyService.js';
import reportService from '../services/reportService.js';
import CodeEditor from '../components/editor/CodeEditor.jsx';
import OutputPanel from '../components/editor/OutputPanel.jsx';
import ReviewPanel from '../components/editor/ReviewPanel.jsx';
import { getLanguage } from '../utils/constants.js';

/**
 * Read-only view of a single Analysis document: the exact code that was
 * submitted, whatever Judge0 result was attached to it, and the full
 * Gemini review — reusing the same editor/output/review components the
 * live Editor page uses, just in `readOnly` mode.
 */
export default function HistoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await historyService.getHistoryItem(id);
        if (!cancelled) setAnalysis(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Could not load this analysis');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleBookmarkToggle = async () => {
    const isBookmarked = await historyService.toggleBookmark(id);
    setAnalysis((prev) => ({ ...prev, isBookmarked }));
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${analysis.title}" from your history? This can't be undone.`)) {
      return;
    }
    try {
      await historyService.deleteHistoryItem(id);
      toast.success('Removed from history');
      navigate('/history');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete that entry');
    }
  };

  const handleDownloadReport = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const filenameHint = (analysis.title || 'codejudge-report')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60);
      await reportService.downloadReport(id, filenameHint || 'codejudge-report');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not generate the PDF report');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleReopenInEditor = () => {
    // Editor state lives in localStorage, keyed exactly the way
    // useEditorSettings expects it — write directly so the Editor page
    // picks this snippet up the moment it mounts.
    try {
      const codeByLanguage = JSON.parse(localStorage.getItem('cj_editor_code') || '{}');
      codeByLanguage[analysis.language] = analysis.code;
      localStorage.setItem('cj_editor_code', JSON.stringify(codeByLanguage));
      localStorage.setItem('cj_editor_language', JSON.stringify(analysis.language));
    } catch {
      // localStorage unavailable — editor will just open with its own
      // default snippet instead of this one, which is a safe fallback.
    }
    navigate('/editor');
  };

  if (loading) {
    return (
      <div className="glass-card p-10 flex items-center justify-center text-slate-400">
        Loading analysis…
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="glass-card p-10 text-center space-y-4">
        <p className="text-slate-500 dark:text-slate-400">{error || 'Analysis not found'}</p>
        <Link to="/history" className="btn-primary inline-flex">
          Back to History
        </Link>
      </div>
    );
  }

  const currentLang = getLanguage(analysis.language);

  return (
    <div className="space-y-4">
      <Link
        to="/history"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
      >
        <FiArrowLeft size={15} /> Back to History
      </Link>

      <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold font-display truncate">{analysis.title}</h1>
          <p className="text-sm text-slate-400 capitalize mt-0.5">
            {currentLang.label} · {new Date(analysis.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={handleReopenInEditor} className="btn-secondary text-sm">
            <FiCode size={15} /> Reopen in Editor
          </button>
          <button
            onClick={handleDownloadReport}
            disabled={isDownloading}
            className="btn-secondary text-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FiDownload size={15} /> {isDownloading ? 'Preparing…' : 'Download Report'}
          </button>
          <button
            onClick={handleBookmarkToggle}
            title={analysis.isBookmarked ? 'Remove bookmark' : 'Bookmark'}
            className={`p-2.5 rounded-lg transition-colors ${
              analysis.isBookmarked
                ? 'text-primary-500 bg-primary-50 dark:bg-primary-500/10'
                : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FiBookmark size={16} className={analysis.isBookmarked ? 'fill-current' : ''} />
          </button>
          <button
            onClick={handleDelete}
            title="Delete"
            className="p-2.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[420px]">
        <div className="lg:col-span-2 glass-card p-1 overflow-hidden">
          <CodeEditor
            language={analysis.language}
            value={analysis.code}
            onChange={() => {}}
            theme="vs-dark"
            fontSize={14}
            readOnly
          />
        </div>
        <OutputPanel result={analysis.execution?.status ? analysis.execution : null} readOnly />
      </div>

      {analysis.review?.raw && <ReviewPanel review={analysis.review.raw} />}
    </div>
  );
}
