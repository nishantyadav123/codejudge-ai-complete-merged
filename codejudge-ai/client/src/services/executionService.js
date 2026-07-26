import api from './api';

const executionService = {
  /**
   * Runs a code snippet through the backend (which forwards it to
   * Judge0) and returns the execution result plus updated gamification
   * numbers (xp/level/streak) so the caller can reflect them in the UI
   * without a separate dashboard refetch.
   */
  async runCode({ language, code, stdin = '' }) {
    const { data } = await api.post('/execution/run', { language, code, stdin });
    return data; // { success, message, result, gamification }
  },
};

export default executionService;
