import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiCode,
  FiClock,
  FiUser,
  FiLogOut,
  FiX,
} from 'react-icons/fi';
import useAuth from '../../hooks/useAuth.js';

// Editor/History are wired up as their phases land — shown now,
// disabled until then, so the nav doesn't visibly reshuffle.
const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: FiHome, enabled: true },
  { label: 'Code Editor', to: '/editor', icon: FiCode, enabled: true },
  { label: 'History', to: '/history', icon: FiClock, enabled: true },
  { label: 'Profile', to: '/profile', icon: FiUser, enabled: true },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 font-display font-semibold text-lg">
          <span className="h-8 w-8 rounded-lg bg-primary-600 text-white flex items-center justify-center font-mono text-sm">
            {'</>'}
          </span>
          CodeJudge AI
        </div>
        <button
          onClick={onClose}
          className="lg:hidden text-xl text-slate-500 dark:text-slate-400"
          aria-label="Close menu"
        >
          <FiX />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map(({ label, to, icon: Icon, enabled }) =>
          enabled ? (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/10 dark:text-primary-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ) : (
            <div
              key={to}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 dark:text-slate-600 cursor-not-allowed"
              title="Coming in a later phase"
            >
              <Icon size={18} />
              {label}
              <span className="ml-auto text-[10px] uppercase tracking-wide bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                Soon
              </span>
            </div>
          )
        )}
      </nav>

      <div className="px-3 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="h-9 w-9 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-semibold font-display shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-2 w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <FiLogOut size={18} />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: fixed sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-surface-dark">
        {content}
      </aside>

      {/* Mobile: slide-over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-surface-dark shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
