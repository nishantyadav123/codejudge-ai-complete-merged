import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js';
import { FiTrendingUp } from 'react-icons/fi';
import EmptyState from '../ui/EmptyState.jsx';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function ScoreProgressChart({ progress, range, onRangeChange }) {
  const data = {
    labels: progress.map((p) =>
      new Date(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    ),
    datasets: [
      {
        label: 'Average Score',
        data: progress.map((p) => p.avgScore),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.12)',
        tension: 0.35,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: '#4f46e5',
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { min: 0, max: 100, ticks: { stepSize: 20 } } },
  };

  return (
    <div className="glass-card p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold font-display text-slate-800 dark:text-slate-100">
          Score Progress
        </h3>
        <div className="flex gap-1.5">
          {['weekly', 'monthly'].map((r) => (
            <button
              key={r}
              onClick={() => onRangeChange(r)}
              className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                range === r
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {r === 'weekly' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      {progress.length === 0 ? (
        <EmptyState
          icon={FiTrendingUp}
          title="No score data yet"
          description="This chart fills in automatically as you submit code for AI review."
        />
      ) : (
        <Line data={data} options={options} />
      )}
    </div>
  );
}
