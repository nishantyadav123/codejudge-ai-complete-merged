import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiX,
  FiBookmark,
  FiTrash2,
  FiExternalLink,
  FiTerminal,
  FiCpu,
} from 'react-icons/fi';
import historyService from '../../services/historyService.js';
import { getLanguage } from '../../utils/constants.js';
import ReadOnlyCodeViewer from '../editor/ReadOnlyCodeViewer.jsx';
import ReviewPanel from '../editor/ReviewPanel.jsx';

/**
 * Right-side drawer opened from the History list. Fetches the *full*
 * document (code + execution + review.raw) on open, since the list view
 * only carries a lightweight projection to keep pagination fast.
 */
export default function HistoryDetailDrawer({
  analysisId,
  onClose,
  onToggleBookmark,
  onDelete,
  onReopenInEditor,
}) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!analysisId) return;

    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await historyService.getAnalysisById(analysisId);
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
  }, [analysisId]);

  // Lock background scroll while the drawer is open.
  useEffect(() => {
    if (!analysisId) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [analysisId]);

  const open = Boolean(analysisId);
  const language = analysis ? getLanguage(analysis.language) : null;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/40"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            className="absolute right-0 top-0 h-full w-full sm:w-[560px] lg:w-[680px] bg-surface-light dark:bg-surface-dark shadow-xl overflow-y-auto"
          >
            <div className="sticky top-0 z-10 bg-surface-light/90 dark:bg-surface-dark/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 px-5 py-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold font-display text-slate-800 dark:text-slate-100 truncate">
                  {analysis?.title || 'Loading…'}
                </h2>
                {analysis && (
                  <p className="text-xs text-slate-400 mt-0.5 capitalize">
                    {language.label} · {new Date(analysis.createdAt).toLocaleString()}
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                className="h-9 w-9 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {loading && (
                <div className="space-y-3">
                  <div className="h-8 w-40 animate-pulseSlow rounded-lg bg-slate-200/70 dark:bg-slate-800/60" />
                  <div className="h-64 animate-pulseSlow rounded-xl bg-slate-200/70 dark:bg-slate-800/60" />
                </div>
              )}

              {error && (
                <div className="glass-card p-6 text-center">
                  <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
                </div>
              )}

              {analysis && !loading && (
                <>
                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={() => onReopenInEditor(analysis)} className="btn-primary text-sm">
                      <FiExternalLink size={14} />
                      Reopen in Editor
                    </button>
                    <button
                      onClick={() => onToggleBookmark(analysis._id)}
                      className="btn-secondary text-sm"
                    >
                      <FiBookmark size={14} className={analysis.isBookmarked ? 'fill-current' : ''} />
                      {analysis.isBookmarked ? 'Bookmarked' : 'Bookmark'}
                    </button>
                    <button
                      onClick={() => onDelete(analysis)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-rose-600 border border-rose-200 dark:border-rose-500/20 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    >
                      <FiTrash2 size={14} />
                      Delete
                    </button>
                  </div>

                  {/* Code */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                      Submitted Code
                    </h3>
                    <ReadOnlyCodeViewer language={language.monacoId} value={analysis.code} />
                  </div>

                  {/* Execution result */}
                  {analysis.execution?.status && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                        <FiTerminal size={14} /> Execution Result
                      </h3>
                      <div className="glass-card p-4 space-y-2 text-sm">
                        <p>
                          <span className="text-slate-400">Status:</span>{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {analysis.execution.status}
                          </span>
                          {analysis.execution.timeMs != null && (
                            <span className="text-slate-400">
                              {' '}
                              · {analysis.execution.timeMs}ms
                            </span>
                          )}
                          {analysis.execution.memoryKb != null && (
                            <span className="text-slate-400">
                              {' '}
                              · {analysis.execution.memoryKb}KB
                            </span>
                          )}
                        </p>
                        {analysis.execution.stdout && (
                          <pre className="bg-slate-50 dark:bg-slate-900/60 rounded-lg p-3 text-xs overflow-x-auto whitespace-pre-wrap">
                            {analysis.execution.stdout}
                          </pre>
                        )}
                        {analysis.execution.stderr && (
                          <pre className="bg-rose-50 dark:bg-rose-500/5 text-rose-600 dark:text-rose-400 rounded-lg p-3 text-xs overflow-x-auto whitespace-pre-wrap">
                            {analysis.execution.stderr}
                          </pre>
                        )}
                      </div>
                    </div>
                  )}

                  {/* AI review */}
                  {analysis.review?.raw && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                        <FiCpu size={14} /> AI Review
                      </h3>
                      <ReviewPanel review={analysis.review.raw} isAnalyzing={false} />
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
