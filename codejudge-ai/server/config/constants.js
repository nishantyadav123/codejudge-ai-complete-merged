/**
 * Central place for app-wide constants so magic strings/numbers
 * don't get scattered across controllers and services.
 */

module.exports = {
  SUPPORTED_LANGUAGES: ['javascript', 'python', 'java', 'cpp'],

  // Maps our internal language keys -> Judge0 language IDs
  JUDGE0_LANGUAGE_IDS: {
    javascript: 63, // Node.js
    python: 71, // Python 3
    java: 62, // Java (OpenJDK 13)
    cpp: 54, // C++ (GCC 9.2.0)
  },

  XP_RULES: {
    CODE_RUN: 2,
    CODE_ANALYZED: 10,
    REFACTOR_ACCEPTED: 15,
    DAILY_STREAK_BONUS: 5,
    BOOKMARK: 1,
  },

  LEVEL_XP_THRESHOLD: 100, // XP required per level

  BADGES: {
    FIRST_ANALYSIS: 'first-analysis',
    STREAK_7: 'streak-7',
    STREAK_30: 'streak-30',
    BUG_HUNTER: 'bug-hunter',
    OPTIMIZER: 'optimizer',
    POLYGLOT: 'polyglot',
  },

  ROLES: {
    USER: 'user',
    ADMIN: 'admin',
  },
};
