import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import CodeDemoMockup from './CodeDemoMockup.jsx';

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary-50 via-white to-white dark:from-primary-950/40 dark:via-surface-dark dark:to-surface-dark" />

      <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 text-xs font-medium px-3 py-1 mb-5">
            Built for students learning to write better code
          </span>

          <h1 className="text-4xl sm:text-5xl font-display font-bold leading-[1.1] mb-5">
            Your code compiles.
            <br />
            <span className="text-primary-600">But is it actually good?</span>
          </h1>

          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-lg mb-8">
            CodeJudge AI runs your code, reviews it like a senior engineer would,
            and explains exactly what to fix and why — so every submission
            teaches you something.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link to="/register" className="btn-primary text-base px-6 py-3">
              Start reviewing for free <FiArrowRight />
            </Link>
            <a href="#how-it-works" className="btn-secondary text-base px-6 py-3">
              See how it works
            </a>
          </div>

          <div className="flex items-center gap-6 mt-10 text-sm text-slate-500 dark:text-slate-400">
            <span>Java</span>
            <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
            <span>Python</span>
            <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
            <span>C++</span>
            <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
            <span>JavaScript</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <CodeDemoMockup />
        </motion.div>
      </div>
    </section>
  );
}
