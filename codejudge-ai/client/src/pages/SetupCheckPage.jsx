import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

/**
 * This page exists only for Phase 1 to confirm the full toolchain
 * (Vite, React 19, Tailwind, Axios -> Express -> MongoDB) is wired
 * up correctly. It will be replaced by the real landing page in Phase 3.
 */
export default function SetupCheckPage() {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    axios
      .get('/api/health')
      .then(() => {
        setApiStatus('online');
        toast.success('Backend connected successfully');
      })
      .catch(() => {
        setApiStatus('offline');
        toast.error('Could not reach backend API');
      });
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass-card max-w-lg w-full p-8 text-center animate-fadeInUp">
        <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-primary-600 flex items-center justify-center shadow-glow">
          <span className="font-mono text-white text-xl font-bold">{'</>'}</span>
        </div>
        <h1 className="text-2xl font-bold mb-1">CodeJudge AI</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-6">
          AI-Powered Code Analysis, Code Review &amp; Learning Platform
        </p>

        <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-4 text-left text-sm space-y-2">
          <StatusRow label="Frontend (Vite + React 19)" status="online" />
          <StatusRow label="Tailwind CSS" status="online" />
          <StatusRow label="Backend API" status={apiStatus} />
        </div>

        <p className="mt-6 text-xs text-slate-400">
          Phase 1 scaffolding complete. Continue to Phase 2 to build authentication.
        </p>
      </div>
    </div>
  );
}

function StatusRow({ label, status }) {
  const color =
    status === 'online'
      ? 'bg-accent-500'
      : status === 'checking'
        ? 'bg-amber-400 animate-pulseSlow'
        : 'bg-red-500';

  return (
    <div className="flex items-center justify-between">
      <span>{label}</span>
      <span className="flex items-center gap-2 capitalize text-slate-500 dark:text-slate-400">
        <span className={`h-2 w-2 rounded-full ${color}`} />
        {status}
      </span>
    </div>
  );
}
