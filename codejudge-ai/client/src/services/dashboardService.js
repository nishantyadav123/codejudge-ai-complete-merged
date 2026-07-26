import api from './api';

const dashboardService = {
  async getStats() {
    const { data } = await api.get('/dashboard/stats');
    return data.stats;
  },

  async getRecentAnalyses(limit = 5) {
    const { data } = await api.get(`/dashboard/recent?limit=${limit}`);
    return data.analyses;
  },

  async getBookmarks() {
    const { data } = await api.get('/dashboard/bookmarks');
    return data.bookmarks;
  },

  async getProgress(range = 'weekly') {
    const { data } = await api.get(`/dashboard/progress?range=${range}`);
    return data.progress;
  },
};

export default dashboardService;
