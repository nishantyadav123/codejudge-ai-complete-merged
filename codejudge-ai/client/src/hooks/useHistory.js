import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import historyService from '../services/historyService.js';

/**
 * Drives the History page: keeps filters/pagination in state, refetches
 * whenever they change (debounced for free-text search so we don't fire
 * a request on every keystroke), and exposes delete/bookmark actions
 * that optimistically update the local list instead of a full refetch.
 */
export default function useHistory() {
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [language, setLanguage] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await historyService.getHistory({
        page,
        limit: 10,
        language: language || undefined,
        bookmarked: bookmarkedOnly || undefined,
        search: search || undefined,
        sort,
      });
      setHistory(data.history);
      setTotalPages(data.totalPages);
      setTotalResults(data.totalResults);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your history');
    } finally {
      setLoading(false);
    }
  }, [page, language, bookmarkedOnly, search, sort]);

  // Debounce search so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(fetchHistory, search ? 400 : 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, language, bookmarkedOnly, sort, search]);

  // Any filter change other than page itself should reset back to page 1.
  const updateFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const remove = async (id) => {
    try {
      await historyService.deleteHistoryItem(id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      setTotalResults((prev) => Math.max(prev - 1, 0));
      toast.success('Removed from history');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete that entry');
    }
  };

  const toggleBookmark = async (id) => {
    // Optimistic update — flip it locally first, then reconcile with
    // whatever the server actually persisted.
    setHistory((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isBookmarked: !item.isBookmarked } : item))
    );
    try {
      const isBookmarked = await historyService.toggleBookmark(id);
      setHistory((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isBookmarked } : item))
      );
    } catch (err) {
      // Roll back on failure
      setHistory((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isBookmarked: !item.isBookmarked } : item))
      );
      toast.error(err.response?.data?.message || 'Could not update bookmark');
    }
  };

  return {
    history,
    page,
    setPage,
    totalPages,
    totalResults,
    language,
    setLanguage: updateFilter(setLanguage),
    bookmarkedOnly,
    setBookmarkedOnly: updateFilter(setBookmarkedOnly),
    search,
    setSearch: updateFilter(setSearch),
    sort,
    setSort: updateFilter(setSort),
    loading,
    error,
    refetch: fetchHistory,
    remove,
    toggleBookmark,
  };
}
