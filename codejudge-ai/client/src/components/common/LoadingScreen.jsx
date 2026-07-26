export default function LoadingScreen({ label = 'Loading...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 rounded-full border-2 border-primary-200 border-t-primary-600 animate-spin" />
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
