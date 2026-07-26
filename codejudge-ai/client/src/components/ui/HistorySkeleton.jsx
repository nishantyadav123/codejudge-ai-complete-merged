const Block = ({ className = '' }) => (
  <div
    className={`animate-pulseSlow rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 ${className}`}
  />
);

export default function HistorySkeleton() {
  return (
    <div className="space-y-4">
      <Block className="h-14 w-full" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Block key={i} className="h-20 w-full" />
        ))}
      </div>
    </div>
  );
}
