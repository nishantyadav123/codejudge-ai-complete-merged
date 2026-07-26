import { motion } from 'framer-motion';

/**
 * Split-screen layout: branding/value-prop panel on the left,
 * form content (children) on the right. Collapses to a single
 * column on small screens.
 */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Branding panel */}
      <div className="hidden lg:flex relative flex-col justify-between p-12 bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_20%,white,transparent_35%)]" />
        <div className="relative flex items-center gap-2 font-display font-semibold text-lg">
          <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center font-mono text-sm">
            {'</>'}
          </span>
          CodeJudge AI
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <h2 className="text-3xl font-display font-bold leading-tight mb-4">
            Write code. Get an honest review.
            <br />
            Actually learn something.
          </h2>
          <p className="text-primary-100 max-w-md">
            Run, analyze, and refactor your code with AI feedback that explains
            the "why" — not just a score.
          </p>
        </motion.div>

        <div className="relative flex gap-6 text-sm text-primary-100">
          <span>Java · Python · C++ · JavaScript</span>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm mx-auto"
        >
          <div className="lg:hidden mb-8 flex items-center gap-2 font-display font-semibold text-lg text-primary-600">
            <span className="h-8 w-8 rounded-lg bg-primary-600 text-white flex items-center justify-center font-mono text-sm">
              {'</>'}
            </span>
            CodeJudge AI
          </div>
          <h1 className="text-2xl font-bold font-display mb-1">{title}</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
