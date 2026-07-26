import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiAlertTriangle, FiCpu } from 'react-icons/fi';

const CODE_LINES = [
  { n: 1, text: 'def find_duplicate(nums):', c: 'text-primary-300' },
  { n: 2, text: '    seen = set()', c: 'text-slate-300' },
  { n: 3, text: '    for i in range(len(nums)):', c: 'text-amber-300' },
  { n: 4, text: '        for j in range(len(nums)):', c: 'text-amber-300' },
  { n: 5, text: '            if i != j and nums[i] == nums[j]:', c: 'text-slate-300' },
  { n: 6, text: '                return nums[i]', c: 'text-emerald-300' },
  { n: 7, text: '    return -1', c: 'text-slate-300' },
];

const SUGGESTIONS = [
  { icon: FiAlertTriangle, tone: 'text-amber-500', text: 'Time complexity is O(n²) — a set-based pass gets this to O(n)' },
  { icon: FiCheckCircle, tone: 'text-accent-500', text: 'Naming and structure are clear and readable' },
  { icon: FiCpu, tone: 'text-primary-500', text: 'Missing edge case: empty list input' },
];

/**
 * This is the hero's "thesis": instead of a generic stat block, it shows
 * the actual product loop — code goes in, AI review comes out — because
 * that loop *is* the product.
 */
export default function CodeDemoMockup() {
  const [stage, setStage] = useState('typing'); // typing -> analyzing -> reviewed

  useEffect(() => {
    const t1 = setTimeout(() => setStage('analyzing'), 1400);
    const t2 = setTimeout(() => setStage('reviewed'), 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="relative">
      <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-[#0d1117]">
        {/* Fake editor titlebar */}
        <div className="flex items-center gap-2 px-4 py-3 bg-[#161b22] border-b border-white/5">
          <span className="h-3 w-3 rounded-full bg-red-500/70" />
          <span className="h-3 w-3 rounded-full bg-amber-400/70" />
          <span className="h-3 w-3 rounded-full bg-emerald-500/70" />
          <span className="ml-3 text-xs text-slate-400 font-mono">solution.py</span>
        </div>

        {/* Code */}
        <div className="p-5 font-mono text-[13px] leading-relaxed">
          {CODE_LINES.map((line, idx) => (
            <motion.div
              key={line.n}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.3 }}
              className="flex gap-4"
            >
              <span className="text-slate-600 select-none w-4 text-right">{line.n}</span>
              <span className={line.c}>{line.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Analysis strip */}
        <div className="border-t border-white/5 px-5 py-4 bg-[#0d1117]">
          <AnimatePresence mode="wait">
            {stage === 'typing' && (
              <motion.p
                key="typing"
                exit={{ opacity: 0 }}
                className="text-xs text-slate-500 font-mono"
              >
                Ready to run...
              </motion.p>
            )}
            {stage === 'analyzing' && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-xs text-primary-300 font-mono"
              >
                <span className="h-3 w-3 rounded-full border-2 border-primary-400 border-t-transparent animate-spin" />
                Gemini is analyzing your code...
              </motion.div>
            )}
            {stage === 'reviewed' && (
              <motion.div
                key="reviewed"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2.5"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-slate-400">AI Review</span>
                  <span className="text-xs font-mono text-amber-400">Score: 68/100</span>
                </div>
                {SUGGESTIONS.map((s, idx) => (
                  <motion.div
                    key={s.text}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.15 }}
                    className="flex items-start gap-2 text-xs text-slate-300"
                  >
                    <s.icon className={`mt-0.5 shrink-0 ${s.tone}`} />
                    <span>{s.text}</span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Ambient glow behind the mockup */}
      <div className="absolute -z-10 -inset-6 bg-primary-500/20 blur-3xl rounded-full" />
    </div>
  );
}
