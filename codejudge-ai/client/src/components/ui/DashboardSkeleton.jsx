const Block = ({ className = '' }) => (
  <div
    className={`animate-pulseSlow rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 ${className}`}
  />
);

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Block className="h-8 w-64" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Block key={i} className="h-24" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Block className="lg:col-span-2 h-72" />
        <Block className="h-72" />
      </div>
      <Block className="h-56" />
    </div>
  );
}
