import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { FiPieChart } from 'react-icons/fi';
import EmptyState from '../ui/EmptyState.jsx';

ChartJS.register(ArcElement, Tooltip, Legend);

// Matches the brand color each language is commonly associated with
const LANGUAGE_COLORS = {
  javascript: '#f7df1e',
  python: '#3776ab',
  java: '#f89820',
  cpp: '#00599c',
};

const LANGUAGE_LABELS = {
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
};

export default function LanguageUsageChart({ languageUsage }) {
  const data = {
    labels: languageUsage.map((l) => LANGUAGE_LABELS[l.language] || l.language),
    datasets: [
      {
        data: languageUsage.map((l) => l.count),
        backgroundColor: languageUsage.map((l) => LANGUAGE_COLORS[l.language] || '#94a3b8'),
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="glass-card p-5 h-full">
      <h3 className="font-semibold font-display text-slate-800 dark:text-slate-100 mb-4">
        Language Usage
      </h3>

      {languageUsage.length === 0 ? (
        <EmptyState
          icon={FiPieChart}
          title="No submissions yet"
          description="Your language breakdown will appear here after your first run."
        />
      ) : (
        <Doughnut data={data} options={{ plugins: { legend: { position: 'bottom' } } }} />
      )}
    </div>
  );
}
