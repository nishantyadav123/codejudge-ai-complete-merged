const asyncHandler = require('express-async-handler');
const Analysis = require('../models/Analysis');

// @desc    Get top-level dashboard stats for the logged-in user
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = asyncHandler(async (req, res) => {
  const user = req.user;

  // Denormalized fields already live on User (see Phase 2 schema), so
  // these are free — no aggregation needed for the headline numbers.
  const languageUsage = await Analysis.aggregate([
    { $match: { user: user._id } },
    { $group: { _id: '$language', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    success: true,
    message: 'Dashboard stats fetched successfully',
    stats: {
      xp: user.xp,
      level: user.level,
      totalReviews: user.totalReviews,
      averageScore: user.averageScore,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      badges: user.badges,
      languageUsage: languageUsage.map((l) => ({
        language: l._id,
        count: l.count,
      })),
    },
  });
});

// @desc    Get the user's most recent analyses
// @route   GET /api/dashboard/recent?limit=5
// @access  Private
const getRecentAnalyses = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 5, 20);

  const analyses = await Analysis.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('title language review.score isBookmarked createdAt');

  res.status(200).json({
    success: true,
    message: 'Recent analyses fetched successfully',
    analyses,
  });
});

// @desc    Get the user's bookmarked analyses
// @route   GET /api/dashboard/bookmarks
// @access  Private
const getBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Analysis.find({
    user: req.user._id,
    isBookmarked: true,
  })
    .sort({ createdAt: -1 })
    .select('title language review.score createdAt');

  res.status(200).json({
    success: true,
    message: 'Bookmarks fetched successfully',
    bookmarks,
  });
});

// @desc    Get score progress over time, bucketed by day
// @route   GET /api/dashboard/progress?range=weekly|monthly
// @access  Private
const getProgress = asyncHandler(async (req, res) => {
  const range = req.query.range === 'monthly' ? 'monthly' : 'weekly';
  const days = range === 'monthly' ? 30 : 7;

  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const progress = await Analysis.aggregate([
    {
      $match: {
        user: req.user._id,
        createdAt: { $gte: since },
        'review.score': { $ne: null },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        avgScore: { $avg: '$review.score' },
        submissions: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    message: 'Progress data fetched successfully',
    range,
    progress: progress.map((p) => ({
      date: p._id,
      avgScore: Math.round(p.avgScore),
      submissions: p.submissions,
    })),
  });
});

module.exports = {
  getStats,
  getRecentAnalyses,
  getBookmarks,
  getProgress,
};
