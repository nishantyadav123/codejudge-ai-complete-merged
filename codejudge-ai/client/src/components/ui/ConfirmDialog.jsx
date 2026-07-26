import { AnimatePresence, motion } from 'framer-motion';
import { FiAlertTriangle } from 'react-icons/fi';

/**
 * Small blocking confirmation modal for destructive actions (e.g. delete
 * an analysis). Deliberately minimal — no portal/focus-trap library, just
 * enough to stop an accidental click from being irreversible.
 */
export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  danger = true,
  onConfirm,
  onCancel,
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/50"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.15 }}
            className="relative glass-card bg-white dark:bg-surface-darkCard w-full max-w-sm p-5"
            role="alertdialog"
            aria-modal="true"
          >
            <div className="flex items-start gap-3">
              <div
                className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center ${
                  danger
                    ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/10'
                    : 'bg-primary-50 text-primary-600 dark:bg-primary-500/10'
                }`}
              >
                <FiAlertTriangle size={18} />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold font-display text-slate-800 dark:text-slate-100">
                  {title}
                </h3>
                {description && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{description}</p>
                )}
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={onCancel} className="btn-secondary text-sm">
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className={`text-sm inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-medium transition-colors ${
                  danger
                    ? 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white'
                    : 'btn-primary'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
