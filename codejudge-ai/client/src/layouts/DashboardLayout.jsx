import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FiMenu } from 'react-icons/fi';
import Sidebar from '../components/layout/Sidebar.jsx';

/**
 * Shared shell for every authenticated page (Dashboard, Profile, and the
 * Editor/History pages that arrive in later phases). Keeps the sidebar
 * mounted across route changes instead of every page reimplementing it.
 */
export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-surface-light dark:bg-surface-dark">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden flex items-center justify-between px-4 py-4 border-b border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-2 font-display font-semibold">
            <span className="h-7 w-7 rounded-lg bg-primary-600 text-white flex items-center justify-center font-mono text-xs">
              {'</>'}
            </span>
            CodeJudge AI
          </span>
          <button
            onClick={() => setMobileOpen(true)}
            className="text-xl text-slate-600 dark:text-slate-300"
            aria-label="Open menu"
          >
            <FiMenu />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
