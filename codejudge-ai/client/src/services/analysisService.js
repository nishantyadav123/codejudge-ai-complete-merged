import api from './api';

const analysisService = {
  /**
   * Sends code (and, if available, the last Judge0 run result) to the
   * backend for an AI review. Returns the structured review plus
   * updated gamification numbers (xp/level/streak/badges).
   */
  async analyzeCode({ language, code, title, executionResult }) {
    const { data } = await api.post('/analysis/analyze', {
      language,
      code,
      title,
      executionResult,
    });
    return data; // { success, message, analysisId, review, gamification }
  },
};

export default analysisService;
