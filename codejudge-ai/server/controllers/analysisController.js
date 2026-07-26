const asyncHandler = require('express-async-handler');
const geminiService = require('../services/geminiService');
const Analysis = require('../models/Analysis');
const { SUPPORTED_LANGUAGES, XP_RULES } = require('../config/constants');
const {
  awardXp,
  touchStreak,
  maybeAwardFirstAnalysisBadge,
  recordAnalysisScore,
  maybeAwardBugHunterBadge,
  maybeAwardPolyglotBadge,
} = require('../utils/gamification');

// @desc    Run an AI code review via Gemini, save it to history, and
//          update the user's XP / streak / badges / stats
// @route   POST /api/analysis/analyze
// @access  Private
const analyzeCode = asyncHandler(async (req, res) => {
  const { language, code, title, executionResult } = req.body;

  const executionContext = executionResult
    ? [
        executionResult.status ? `Status: ${executionResult.status}` : null,
        executionResult.stdout ? `stdout:\n${executionResult.stdout}` : null,
        executionResult.stderr ? `stderr:\n${executionResult.stderr}` : null,
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const review = await geminiService.reviewCode({ language, code, executionContext });

  const analysis = await Analysis.create({
    user: req.user._id,
    title: title || 'Untitled Submission',
    language,
    code,
    execution: executionResult
      ? {
          status: executionResult.status ?? null,
          stdout: executionResult.stdout ?? '',
          stderr: executionResult.stderr ?? '',
          timeMs: executionResult.timeMs ?? null,
          memoryKb: executionResult.memoryKb ?? null,
        }
      : undefined,
    review: {
      score: review.score,
      raw: review,
    },
  });

  // ---- Gamification ----
  const user = req.user;
  const totalIssuesFound =
    review.syntaxErrors.length + review.runtimeErrors.length + review.logicalErrors.length;

  awardXp(user, XP_RULES.CODE_ANALYZED);
  touchStreak(user);
  recordAnalysisScore(user, review.score);
  maybeAwardFirstAnalysisBadge(user);
  maybeAwardBugHunterBadge(user, totalIssuesFound);

  const distinctLanguages = await Analysis.distinct('language', { user: user._id });
  maybeAwardPolyglotBadge(user, distinctLanguages.length, SUPPORTED_LANGUAGES.length);

  await user.save();

  res.status(201).json({
    success: true,
    message: 'Code analyzed successfully',
    analysisId: analysis._id,
    review,
    gamification: {
      xp: user.xp,
      level: user.level,
      currentStreak: user.currentStreak,
      badges: user.badges,
      totalReviews: user.totalReviews,
      averageScore: user.averageScore,
    },
  });
});

module.exports = { analyzeCode };
