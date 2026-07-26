import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SectionHeading } from './Features.jsx';

const TABS = ['Dashboard', 'Complexity Visualizer', 'Test Cases'];

export default function Screenshots() {
  const [active, setActive] = useState(TABS[0]);

  return (
    <section className="py-24">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          eyebrow="Product preview"
          title="A workspace built around one goal: understanding your code"
          subtitle="Every screen ties back to the same review, so nothing feels bolted on."
        />

        <div className="flex flex-wrap gap-2 mt-8 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActive(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                active === tab
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="glass-card p-3 sm:p-6 min-h-[340px]">
          <AnimatePresence mode="wait">
            {active === 'Dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <DashboardMockup />
              </motion.div>
            )}
            {active === 'Complexity Visualizer' && (
              <motion.div
                key="complexity"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <ComplexityMockup />
              </motion.div>
            )}
            {active === 'Test Cases' && (
              <motion.div
                key="tests"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <TestCasesMockup />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function DashboardMockup() {
  const bars = [40, 65, 50, 80, 60, 90, 70];
  return (
    <div className="grid sm:grid-cols-3 gap-4 p-2">
      <MiniStat label="Average Score" value="82" />
      <MiniStat label="Total Reviews" value="47" />
      <MiniStat label="Day Streak" value="12" />
      <div className="sm:col-span-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-5 mt-2">
        <p className="text-xs text-slate-500 mb-4">Weekly progress</p>
        <div className="flex items-end gap-3 h-32">
          {bars.map((h, i) => (
            <div key={i} className="flex-1 rounded-t-md bg-primary-500/70" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-5 text-center">
      <p className="text-2xl font-bold font-display text-primary-600">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  );
}

function ComplexityMockup() {
  return (
    <div className="p-2 grid sm:grid-cols-2 gap-4">
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-5">
        <p className="text-xs text-slate-500 mb-2">Current complexity</p>
        <p className="font-mono text-2xl text-amber-500 font-semibold">O(n²)</p>
        <p className="text-xs text-slate-400 mt-2">Nested loop over the same array</p>
      </div>
      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-5">
        <p className="text-xs text-slate-500 mb-2">Suggested complexity</p>
        <p className="font-mono text-2xl text-accent-500 font-semibold">O(n)</p>
        <p className="text-xs text-slate-400 mt-2">Single pass using a hash set</p>
      </div>
    </div>
  );
}

function TestCasesMockup() {
  const rows = [
    { type: 'Normal', input: '[1, 2, 3, 4]', status: 'Pass' },
    { type: 'Edge', input: '[]', status: 'Pass' },
    { type: 'Corner', input: '[5]', status: 'Pass' },
    { type: 'Stress', input: '10,000 elements', status: 'Pass' },
  ];
  return (
    <div className="p-2 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-slate-400 uppercase tracking-wide">
            <th className="pb-3 font-medium">Type</th>
            <th className="pb-3 font-medium">Input</th>
            <th className="pb-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.type} className="border-t border-slate-100 dark:border-slate-800">
              <td className="py-3 font-medium">{row.type}</td>
              <td className="py-3 font-mono text-slate-500 dark:text-slate-400">{row.input}</td>
              <td className="py-3">
                <span className="text-accent-600 dark:text-accent-400 font-medium">{row.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
