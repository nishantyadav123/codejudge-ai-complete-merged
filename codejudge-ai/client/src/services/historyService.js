import api from './api';

const historyService = {
  async getHistory({ page = 1, limit = 10, language, bookmarked, search, sort } = {}) {
    const params = { page, limit, sort };
    if (language) params.language = language;
    if (bookmarked) params.bookmarked = true;
    if (search) params.search = search;

    const { data } = await api.get('/history', { params });
    return data; // { success, message, page, totalPages, totalResults, history }
  },

  async getHistoryItem(id) {
    const { data } = await api.get(`/history/${id}`);
    return data.analysis;
  },

  async deleteHistoryItem(id) {
    await api.delete(`/history/${id}`);
  },

  async toggleBookmark(id) {
    const { data } = await api.patch(`/history/${id}/bookmark`);
    return data.isBookmarked;
  },
};

export default historyService;
