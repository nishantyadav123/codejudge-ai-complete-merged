const { LEVEL_XP_THRESHOLD, BADGES } = require('../config/constants');

/**
 * Mutates a Mongoose User document in-memory (does NOT call save()) to
 * apply an XP gain, recompute level, and roll the daily streak forward.
 * Callers are expected to `await user.save()` once after this runs so a
 * single request only issues one write, no matter how many helpers touch
 * the user (e.g. run code -> XP, then analyze -> more XP + a badge).
 *
 * Kept framework-agnostic (no req/res) so it can be reused from the
 * execution controller (Phase 6), the Gemini review controller (Phase 7),
 * and the refactor endpoint later, without duplicating streak math.
 */
function awardXp(user, amount) {
  if (!amount) return;

  user.xp += amount;

  const newLevel = Math.floor(user.xp / LEVEL_XP_THRESHOLD) + 1;
  if (newLevel > user.level) {
    user.level = newLevel;
  }
}

/**
 * Updates currentStreak/longestStreak/lastActivityDate based on whether
 * the user was last active yesterday (continues streak), today (no-op,
 * already counted), or earlier than that (streak resets to 1).
 * Returns true if this call started/continued a *new* day's streak, so
 * callers can decide whether to also award a daily bonus + badges.
 */
function touchStreak(user) {
  const today = startOfDay(new Date());
  const lastActive = user.lastActivityDate ? startOfDay(user.lastActivityDate) : null;

  if (lastActive && sameDay(lastActive, today)) {
    return false; // already active today, streak unchanged
  }

  const isConsecutiveDay =
    lastActive && sameDay(new Date(lastActive.getTime() + 24 * 60 * 60 * 1000), today);

  user.currentStreak = isConsecutiveDay ? user.currentStreak + 1 : 1;
  user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
  user.lastActivityDate = today;

  if (user.currentStreak === 7 && !user.badges.includes(BADGES.STREAK_7)) {
    user.badges.push(BADGES.STREAK_7);
  }
  if (user.currentStreak === 30 && !user.badges.includes(BADGES.STREAK_30)) {
    user.badges.push(BADGES.STREAK_30);
  }

  return true;
}

/** Awards the "first analysis ever" badge exactly once. */
function maybeAwardFirstAnalysisBadge(user) {
  if (!user.badges.includes(BADGES.FIRST_ANALYSIS)) {
    user.badges.push(BADGES.FIRST_ANALYSIS);
  }
}

/**
 * Updates the denormalized totalReviews/averageScore fields on User so
 * the dashboard (Phase 4) can read them without an aggregation query.
 * Uses a running-average formula rather than re-scanning every
 * Analysis document on each review.
 */
function recordAnalysisScore(user, score) {
  const previousTotal = user.totalReviews;
  const previousAverage = user.averageScore;

  user.totalReviews = previousTotal + 1;
  user.averageScore = Math.round(
    (previousAverage * previousTotal + score) / user.totalReviews
  );
}

/** Awards the "bug hunter" badge the first time a review surfaces 3+ issues. */
function maybeAwardBugHunterBadge(user, totalIssuesFound) {
  if (totalIssuesFound >= 3 && !user.badges.includes(BADGES.BUG_HUNTER)) {
    user.badges.push(BADGES.BUG_HUNTER);
  }
}

/** Awards the "polyglot" badge once a user has analyzed code in every supported language. */
function maybeAwardPolyglotBadge(user, distinctLanguagesAnalyzed, totalSupportedLanguages) {
  if (
    distinctLanguagesAnalyzed >= totalSupportedLanguages &&
    !user.badges.includes(BADGES.POLYGLOT)
  ) {
    user.badges.push(BADGES.POLYGLOT);
  }
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function sameDay(a, b) {
  return a.getTime() === b.getTime();
}

module.exports = {
  awardXp,
  touchStreak,
  maybeAwardFirstAnalysisBadge,
  recordAnalysisScore,
  maybeAwardBugHunterBadge,
  maybeAwardPolyglotBadge,
};
