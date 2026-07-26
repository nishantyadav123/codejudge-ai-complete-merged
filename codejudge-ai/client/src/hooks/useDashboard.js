import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import dashboardService from '../services/dashboardService.js';

/**
 * Fetches everything the dashboard page needs in parallel, and re-fetches
 * just the progress chart when the weekly/monthly toggle changes (the
 * other data doesn't depend on `range`, so no need to refetch it too).
 */
export default function useDashboard() {
  const [stats, setStats] = useState(null);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [progress, setProgress] = useState([]);
  const [range, setRange] = useState('weekly');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCore = useCallback(async () => {
    const [statsData, recentData, bookmarksData] = await Promise.all([
      dashboardService.getStats(),
      dashboardService.getRecentAnalyses(5),
      dashboardService.getBookmarks(),
    ]);
    setStats(statsData);
    setRecentAnalyses(recentData);
    setBookmarks(bookmarksData);
  }, []);

  const loadProgress = useCallback(async (currentRange) => {
    const progressData = await dashboardService.getProgress(currentRange);
    setProgress(progressData);
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        setError(null);
        await Promise.all([loadCore(), loadProgress(range)]);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load your dashboard');
        toast.error('Could not load your dashboard');
      } finally {
        setLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Skip the very first render — the effect above already loads `range`.
    if (loading) return;
    loadProgress(range).catch(() => toast.error('Could not load progress chart'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const refetch = useCallback(async () => {
    try {
      setError(null);
      await Promise.all([loadCore(), loadProgress(range)]);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your dashboard');
    }
  }, [loadCore, loadProgress, range]);

  return {
    stats,
    recentAnalyses,
    bookmarks,
    progress,
    range,
    setRange,
    loading,
    error,
    refetch,
  };
}
