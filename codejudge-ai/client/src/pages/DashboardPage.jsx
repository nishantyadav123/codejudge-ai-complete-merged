import { FiFileText, FiStar, FiBarChart2, FiTrendingUp } from 'react-icons/fi';
import useAuth from '../hooks/useAuth.js';
import useDashboard from '../hooks/useDashboard.js';
import StatCard from '../components/dashboard/StatCard.jsx';
import StreakBadgesCard from '../components/dashboard/StreakBadgesCard.jsx';
import RecentAnalyses from '../components/dashboard/RecentAnalyses.jsx';
import BookmarksList from '../components/dashboard/BookmarksList.jsx';
import ScoreProgressChart from '../components/charts/ScoreProgressChart.jsx';
import LanguageUsageChart from '../components/charts/LanguageUsageChart.jsx';
import DashboardSkeleton from '../components/ui/DashboardSkeleton.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    stats,
    recentAnalyses,
    bookmarks,
    progress,
    range,
    setRange,
    loading,
    error,
    refetch,
  } = useDashboard();

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="glass-card p-10 text-center">
        <p className="text-slate-500 dark:text-slate-400 mb-4">{error}</p>
        <button onClick={refetch} className="btn-primary">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Here's a snapshot of your progress so far.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiFileText} label="Total Reviews" value={stats.totalReviews} accent="primary" />
        <StatCard
          icon={FiStar}
          label="Average Score"
          value={stats.averageScore ? `${stats.averageScore}/100` : '—'}
          accent="accent"
        />
        <StatCard icon={FiBarChart2} label="XP Earned" value={stats.xp} accent="amber" />
        <StatCard
          icon={FiTrendingUp}
          label="Top Language"
          value={stats.languageUsage[0]?.language || '—'}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ScoreProgressChart progress={progress} range={range} onRangeChange={setRange} />
        </div>
        <StreakBadgesCard stats={stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentAnalyses analyses={recentAnalyses} />
        <div className="space-y-6">
          <LanguageUsageChart languageUsage={stats.languageUsage} />
          <BookmarksList bookmarks={bookmarks} />
        </div>
      </div>
    </div>
  );
}
