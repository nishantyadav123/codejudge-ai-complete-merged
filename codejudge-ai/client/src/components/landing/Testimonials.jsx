import { motion } from 'framer-motion';
import { SectionHeading } from './Features.jsx';

const TESTIMONIALS = [
  {
    name: 'Rohan Mehta',
    role: 'Final year, B.Tech CSE',
    quote:
      "I used to submit code the moment it compiled. Now I actually read the review before submitting — my DSA scores went up because I stopped repeating the same mistakes.",
  },
  {
    name: 'Ananya Iyer',
    role: 'Second year, B.Tech IT',
    quote:
      'The refactor comparison is what sold me. Seeing my code next to the optimized version, line by line, taught me more than most of my lab manuals.',
  },
  {
    name: 'Karthik Rao',
    role: 'Placement prep, campus drive',
    quote:
      "The interview readiness notes on each review helped me walk into my first technical round actually knowing why my approach was O(n²).",
  },
];

export default function Testimonials() {
  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-900/40">
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeading
          eyebrow="From students"
          title="Built for the way students actually practice"
          subtitle="Illustrative feedback based on the kind of experience CodeJudge AI is designed to deliver."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {TESTIMONIALS.map((t, idx) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-6 flex flex-col"
            >
              <blockquote className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                "{t.quote}"
              </blockquote>
              <figcaption className="flex items-center gap-3 mt-5">
                <div className="h-10 w-10 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-semibold font-display">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
