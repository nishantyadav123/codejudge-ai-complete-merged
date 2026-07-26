import { useState } from 'react';
import { FiTerminal } from 'react-icons/fi';
import EmptyState from '../ui/EmptyState.jsx';

/**
 * `result` is null until the user runs code (Phase 6 / Judge0). Shape:
 *   {
 *     status, isAccepted, stdout, stderr, compileOutput,
 *     timeMs, memoryKb, exitCode
 *   }
 */
export default function OutputPanel({ stdin, onStdinChange, result, readOnly = false }) {
  const [tab, setTab] = useState('output');

  // Compile errors (e.g. a Java/C++ snippet that doesn't compile) live in
  // `compileOutput` rather than `stderr` — fall back to whichever is set
  // so the "Errors" tab always shows the useful message.
  const errorsText = result?.stderr || result?.compileOutput || '';

  return (
    <div className="glass-card p-4 h-full flex flex-col gap-4">
      {!readOnly && (
        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Custom Input (stdin)
          </label>
          <textarea
            value={stdin}
            onChange={(e) => onStdinChange(e.target.value)}
            rows={3}
            placeholder="Anything your program reads from stdin goes here..."
            className="input-field resize-none font-mono text-sm"
          />
        </div>
      )}

      <div className="flex items-center gap-1 border-b border-slate-100 dark:border-slate-800">
        {['output', 'errors'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors capitalize ${
              tab === t
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {t}
            {t === 'errors' && errorsText && (
              <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
            )}
          </button>
        ))}

        {result?.status && (
          <span
            className={`ml-auto text-xs font-medium px-2.5 py-1 rounded-full ${
              result.isAccepted
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
            }`}
          >
            {result.status}
          </span>
        )}
      </div>

      <div className="flex-1 min-h-[140px] font-mono text-sm overflow-auto rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
        {!result ? (
          <EmptyState
            icon={FiTerminal}
            title="No output yet"
            description={
              readOnly
                ? 'No execution was attached to this analysis.'
                : 'Run your code to see stdout, stderr, execution time, and memory here.'
            }
          />
        ) : (
          <pre className="whitespace-pre-wrap break-words">
            {tab === 'output' ? result.stdout || '(no output)' : errorsText || '(no errors)'}
          </pre>
        )}
      </div>

      {result && (result.timeMs != null || result.memoryKb != null || result.exitCode != null) && (
        <div className="flex gap-4 text-xs text-slate-400">
          {result.timeMs != null && <span>Time: {result.timeMs} ms</span>}
          {result.memoryKb != null && <span>Memory: {result.memoryKb} KB</span>}
          {result.exitCode != null && <span>Exit code: {result.exitCode}</span>}
        </div>
      )}
    </div>
  );
}
