import { useState } from 'react';
import {
  FiCpu,
  FiChevronDown,
  FiAlertTriangle,
  FiShield,
  FiZap,
  FiEye,
  FiTag,
  FiBriefcase,
  FiBookOpen,
} from 'react-icons/fi';

const scoreTone = (score) => {
  if (score >= 80) return 'text-accent-600 dark:text-accent-400 bg-accent-50 dark:bg-accent-500/10';
  if (score >= 50) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10';
  return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10';
};

const barTone = (score) => {
  if (score >= 80) return 'bg-accent-500';
  if (score >= 50) return 'bg-amber-500';
  return 'bg-rose-500';
};

/**
 * Renders the full structured review returned by POST /api/analysis/analyze.
 * `review` matches the shape normalized server-side in geminiService.js —
 * every array/object field is always present, so no defensive checks
 * are needed here beyond `.length === 0` for empty-state messaging.
 */
export default function ReviewPanel({ review, isAnalyzing }) {
  if (isAnalyzing) {
    return (
      <div className="glass-card p-6 flex items-center gap-3 text-slate-500 dark:text-slate-400">
        <FiCpu className="animate-spin" />
        <span className="text-sm">Gemini is reviewing your code…</span>
      </div>
    );
  }

  if (!review) return null;

  const totalIssues =
    review.syntaxErrors.length + review.runtimeErrors.length + review.logicalErrors.length;

  return (
    <div className="glass-card p-5 md:p-6 space-y-6">
      {/* Header: overall score + summary */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div
          className={`shrink-0 h-16 w-16 rounded-2xl flex items-center justify-center text-xl font-bold font-display ${scoreTone(
            review.score
          )}`}
        >
          {review.score}
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold font-display text-slate-800 dark:text-slate-100">
            AI Code Review
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{review.summary}</p>
        </div>
      </div>

      {/* Metric grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <MetricCard icon={FiEye} label="Readability" metric={review.readability} />
        <MetricCard icon={FiTag} label="Naming" metric={review.naming} />
        <MetricCard icon={FiZap} label="Performance" metric={review.performance} />
        <MetricCard icon={FiShield} label="Security" metric={review.security} />
        <MetricCard icon={FiBriefcase} label="Interview Readiness" metric={review.interviewReadiness} />
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 flex flex-col justify-center gap-1">
          <span className="text-xs text-slate-400">Complexity</span>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Time: {review.timeComplexity}
          </span>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Space: {review.spaceComplexity}
          </span>
        </div>
      </div>

      {/* Issues found */}
      <Section title={`Issues Found ${totalIssues > 0 ? `(${totalIssues})` : ''}`} defaultOpen={totalIssues > 0}>
        {totalIssues === 0 ? (
          <p className="text-sm text-slate-400">No syntax, runtime, or logical errors detected. Nice work!</p>
        ) : (
          <div className="space-y-4">
            <ErrorList title="Syntax Errors" items={review.syntaxErrors} />
            <ErrorList title="Runtime Errors" items={review.runtimeErrors} />
            <ErrorList title="Logical Errors" items={review.logicalErrors} />
          </div>
        )}
      </Section>

      {/* Code smells / edge cases / suggestions */}
      <Section title="Code Smells & Suggestions">
        <BulletGroup label="Code Smells" items={review.codeSmells} empty="None spotted." />
        <BulletGroup label="Missing Edge Cases" items={review.missingEdgeCases} empty="Looks well covered." />
        <BulletGroup label="Professional Suggestions" items={review.suggestions} empty="No further suggestions." />
        {review.security.issues.length > 0 && (
          <BulletGroup label="Security Issues" items={review.security.issues} empty="" />
        )}
      </Section>

      {/* Learning mode */}
      <Section title="Learn From This" icon={FiBookOpen}>
        <BulletGroup label="Common Mistakes" items={review.commonMistakes} empty="—" />
        <BulletGroup label="Interview Questions to Expect" items={review.interviewQuestions} empty="—" />
        <BulletGroup label="Practice Problems" items={review.practiceQuestions} empty="—" />
      </Section>
    </div>
  );
}

function MetricCard({ icon: Icon, label, metric }) {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Icon size={13} /> {label}
        </span>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {metric.score}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full ${barTone(metric.score)}`}
          style={{ width: `${metric.score}%` }}
        />
      </div>
      {metric.feedback && (
        <p className="text-xs text-slate-400 leading-snug">{metric.feedback}</p>
      )}
    </div>
  );
}

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-t border-slate-100 dark:border-slate-800 pt-4 first:border-0 first:pt-0">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</span>
        <FiChevronDown
          size={16}
          className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && <div className="mt-3 space-y-3">{children}</div>}
    </div>
  );
}

function ErrorList({ title, items }) {
  if (items.length === 0) return null;

  return (
    <div>
      <p className="text-xs font-semibold text-rose-500 flex items-center gap-1.5 mb-2">
        <FiAlertTriangle size={13} /> {title}
      </p>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li
            key={i}
            className="text-sm rounded-lg bg-rose-50/60 dark:bg-rose-500/5 border border-rose-100 dark:border-rose-500/10 p-2.5"
          >
            <p className="text-slate-700 dark:text-slate-200 font-medium">
              {item.line != null && <span className="text-rose-500">Line {item.line}: </span>}
              {item.message}
            </p>
            {item.why && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span className="font-medium">Why:</span> {item.why}
              </p>
            )}
            {item.fix && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium">Fix:</span> {item.fix}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BulletGroup({ label, items, empty }) {
  if (items.length === 0 && !empty) return null;

  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">{label}</p>
      {items.length === 0 ? (
        <p className="text-sm text-slate-400">{empty}</p>
      ) : (
        <ul className="list-disc list-inside space-y-1">
          {items.map((item, i) => (
            <li key={i} className="text-sm text-slate-600 dark:text-slate-300">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
