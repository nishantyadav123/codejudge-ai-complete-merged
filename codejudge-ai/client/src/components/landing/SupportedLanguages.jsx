import { motion } from 'framer-motion';
import { FaJava, FaPython, FaJs } from 'react-icons/fa';
import { SiCplusplus } from 'react-icons/si';

const LANGUAGES = [
  { name: 'Java', icon: FaJava, color: 'text-orange-500' },
  { name: 'Python', icon: FaPython, color: 'text-yellow-500' },
  { name: 'C++', icon: SiCplusplus, color: 'text-blue-500' },
  { name: 'JavaScript', icon: FaJs, color: 'text-yellow-400' },
];

export default function SupportedLanguages() {
  return (
    <section id="languages" className="py-16 border-y border-slate-100 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-6">
        <p className="text-center text-sm font-medium text-slate-400 mb-8 uppercase tracking-wide">
          Write, run, and get reviewed in the language you already use
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {LANGUAGES.map((lang, idx) => (
            <motion.div
              key={lang.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className="glass-card flex flex-col items-center justify-center gap-2 py-6"
            >
              <lang.icon className={`text-3xl ${lang.color}`} />
              <span className="text-sm font-medium">{lang.name}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
