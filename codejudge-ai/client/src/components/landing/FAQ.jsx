import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import { SectionHeading } from './Features.jsx';

const FAQS = [
  {
    q: 'Is CodeJudge AI free to use?',
    a: 'Yes. Core features — running code, AI review, and history — are free. It was built as a student project to make code feedback accessible, not to monetize it.',
  },
  {
    q: 'Which languages are supported?',
    a: 'Java, Python, C++, and JavaScript are supported today, both for execution (via Judge0) and AI review (via Gemini).',
  },
  {
    q: 'How is this different from just asking a chatbot to review my code?',
    a: 'CodeJudge AI structures the review consistently every time — syntax, logic, complexity, security, and edge cases — and pairs it with actual code execution, history tracking, and progress stats, instead of a one-off chat reply.',
  },
  {
    q: 'Does it actually run my code, or just analyze it statically?',
    a: 'Both. Judge0 compiles and executes your code against your input to show real output, errors, execution time, and memory — the AI review happens on top of that.',
  },
  {
    q: 'Can I use this to prepare for technical interviews?',
    a: 'That\'s one of the core use cases — every review includes an interview-readiness note, and the AI can generate a related practice question based on your submitted code.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-24">
      <div className="max-w-3xl mx-auto px-6">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions you might have"
        />

        <div className="mt-10 divide-y divide-slate-100 dark:divide-slate-800">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-4">
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between text-left gap-4"
                  aria-expanded={isOpen}
                >
                  <span className="font-medium">{item.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-primary-600 shrink-0"
                  >
                    <FiPlus />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="text-sm text-slate-500 dark:text-slate-400 pt-3 pr-8 leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
