import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

export default function CTA() {
  return (
    <section className="py-20">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-800 px-8 py-14 text-center text-white"
        >
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_20%,white,transparent_40%)]" />
          <h2 className="relative text-3xl font-display font-bold mb-3">
            Your next submission deserves a real review
          </h2>
          <p className="relative text-primary-100 max-w-lg mx-auto mb-8">
            Create a free account and get your first AI code review in under a
            minute.
          </p>
          <Link
            to="/register"
            className="relative inline-flex items-center gap-2 rounded-xl bg-white text-primary-700 font-medium px-6 py-3 hover:bg-primary-50 transition-colors"
          >
            Get started free <FiArrowRight />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
