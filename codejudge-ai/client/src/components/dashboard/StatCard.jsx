import { motion } from 'framer-motion';

const ACCENTS = {
  primary: 'from-primary-500/15 to-primary-500/0 text-primary-600 dark:text-primary-400',
  accent: 'from-accent-500/15 to-accent-500/0 text-accent-600 dark:text-accent-400',
  amber: 'from-amber-500/15 to-amber-500/0 text-amber-600 dark:text-amber-400',
  rose: 'from-rose-500/15 to-rose-500/0 text-rose-600 dark:text-rose-400',
};

export default function StatCard({ icon: Icon, label, value, accent = 'primary', hint }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="glass-card p-5"
    >
      <div
        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${ACCENTS[accent]}`}
      >
        <Icon size={20} />
      </div>
      <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">
        {value}
      </p>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </motion.div>
  );
}
