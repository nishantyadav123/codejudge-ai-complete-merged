import { motion } from 'framer-motion';
import { SectionHeading } from './Features.jsx';

const STEPS = [
  {
    n: '01',
    title: 'Write or paste your code',
    description:
      'Use the built-in Monaco editor — the same one behind VS Code — with themes, auto-save, and file upload/download.',
  },
  {
    n: '02',
    title: 'Run it against real test cases',
    description:
      'Judge0 compiles and executes your code, showing output, errors, execution time, and memory usage instantly.',
  },
  {
    n: '03',
    title: 'Get a structured AI review',
    description:
      'Gemini scores your code and breaks down syntax errors, logic issues, complexity, security, and missing edge cases.',
  },
  {
    n: '04',
    title: 'Learn, refactor, and track progress',
    description:
      'See explanations for every issue, accept AI refactors, and watch your score, streak, and XP grow over time.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-slate-50 dark:bg-slate-900/40">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          eyebrow="How it works"
          title="From submission to understanding in four steps"
          subtitle="The same loop, every time — so feedback becomes a habit, not a one-off."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: idx * 0.12, duration: 0.4 }}
              className="relative"
            >
              <span className="font-display text-4xl font-bold text-primary-200 dark:text-primary-800/60">
                {step.n}
              </span>
              <h3 className="font-semibold font-display mt-2 mb-2">{step.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {step.description}
              </p>
              {idx < STEPS.length - 1 && (
                <span className="hidden lg:block absolute top-5 -right-3 w-6 h-px bg-slate-300 dark:bg-slate-700" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
