import { motion } from 'framer-motion';
import {
  FiCpu,
  FiBookOpen,
  FiRefreshCw,
  FiGitPullRequest,
  FiTarget,
  FiAward,
} from 'react-icons/fi';

const FEATURES = [
  {
    icon: FiCpu,
    title: 'Deep AI Code Review',
    description:
      'Gemini analyzes syntax, logic, security, readability, and complexity — then rates your code and explains every issue in plain language.',
  },
  {
    icon: FiBookOpen,
    title: 'Learning Mode',
    description:
      'For every mistake, see why it happened, how to fix it, and a related interview question so it actually sticks.',
  },
  {
    icon: FiRefreshCw,
    title: 'AI Refactoring',
    description:
      'Get an optimized version of your code with cleaner naming and modern syntax, with every change explained side by side.',
  },
  {
    icon: FiGitPullRequest,
    title: 'Code Comparison',
    description:
      'A diff view highlights exactly what changed between your original code and the AI-optimized version.',
  },
  {
    icon: FiTarget,
    title: 'AI Test Case Generator',
    description:
      'Generate normal, edge, corner, and stress test cases for your function in one click — no more guessing what to test.',
  },
  {
    icon: FiAward,
    title: 'Gamified Progress',
    description:
      'Earn XP, unlock badges, and build a daily streak as your code quality improves over time.',
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          eyebrow="Features"
          title="Everything you need to actually get better"
          subtitle="Not just a compiler. A full feedback loop from code to understanding."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {FEATURES.map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: (idx % 3) * 0.1, duration: 0.4 }}
              className="glass-card p-6 hover:shadow-glow transition-shadow duration-300"
            >
              <div className="h-11 w-11 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-600 dark:text-primary-300 mb-4">
                <feature.icon className="text-xl" />
              </div>
              <h3 className="font-semibold font-display mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && (
        <span className="text-xs font-semibold tracking-wide uppercase text-primary-600">
          {eyebrow}
        </span>
      )}
      <h2 className="text-3xl font-display font-bold mt-2 mb-3">{title}</h2>
      {subtitle && (
        <p className="text-slate-500 dark:text-slate-400 text-base">{subtitle}</p>
      )}
    </div>
  );
}
