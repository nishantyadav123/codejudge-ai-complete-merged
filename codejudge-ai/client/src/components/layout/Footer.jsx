import { Link } from 'react-router-dom';
import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 dark:border-slate-800 mt-24">
      <div className="max-w-6xl mx-auto px-6 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg mb-3">
            <span className="h-8 w-8 rounded-lg bg-primary-600 text-white flex items-center justify-center font-mono text-sm">
              {'</>'}
            </span>
            CodeJudge AI
          </Link>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            AI-powered code analysis, review, and learning — built to help
            students actually understand their code, not just fix it.
          </p>
        </div>

        <FooterColumn
          title="Product"
          links={[
            { label: 'Features', href: '#features' },
            { label: 'How it works', href: '#how-it-works' },
            { label: 'Languages', href: '#languages' },
            { label: 'FAQ', href: '#faq' },
          ]}
        />

        <FooterColumn
          title="Account"
          links={[
            { label: 'Log in', to: '/login' },
            { label: 'Create account', to: '/register' },
          ]}
        />

        <div>
          <h4 className="font-semibold mb-3 text-sm">Connect</h4>
          <div className="flex gap-3">
            <IconLink href="#" label="GitHub">
              <FiGithub />
            </IconLink>
            <IconLink href="#" label="LinkedIn">
              <FiLinkedin />
            </IconLink>
            <IconLink href="mailto:hello@codejudge.ai" label="Email">
              <FiMail />
            </IconLink>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 py-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} CodeJudge AI. Built as a learning project — not
        affiliated with any company.
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <h4 className="font-semibold mb-3 text-sm">{title}</h4>
      <ul className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
        {links.map((link) => (
          <li key={link.label}>
            {link.to ? (
              <Link to={link.to} className="hover:text-primary-600 transition-colors">
                {link.label}
              </Link>
            ) : (
              <a href={link.href} className="hover:text-primary-600 transition-colors">
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function IconLink({ href, label, children }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-primary-600 hover:text-white transition-colors"
    >
      {children}
    </a>
  );
}
