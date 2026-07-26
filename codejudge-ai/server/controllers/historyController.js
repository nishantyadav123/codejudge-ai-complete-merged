const asyncHandler = require('express-async-handler');
const Analysis = require('../models/Analysis');
const { XP_RULES } = require('../config/constants');
const { awardXp } = require('../utils/gamification');

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  scoreHigh: { 'review.score': -1 },
  scoreLow: { 'review.score': 1 },
};

// @desc    List the logged-in user's analysis history — searchable,
//          filterable by language/bookmark, sortable, paginated
// @route   GET /api/history?page=&limit=&language=&bookmarked=&search=&sort=
// @access  Private
const getHistory = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Number(req.query.limit) || 10, 50);
  const sort = SORT_MAP[req.query.sort] || SORT_MAP.newest;

  const filter = { user: req.user._id };
  if (req.query.language) filter.language = req.query.language;
  if (req.query.bookmarked === 'true') filter.isBookmarked = true;
  if (req.query.search) {
    filter.title = { $regex: escapeRegex(req.query.search), $options: 'i' };
  }

  const [items, totalResults] = await Promise.all([
    Analysis.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .select('title language review.score isBookmarked execution.status createdAt'),
    Analysis.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    message: 'History fetched successfully',
    page,
    totalPages: Math.max(Math.ceil(totalResults / limit), 1),
    totalResults,
    history: items,
  });
});

// @desc    Get one analysis in full (code, execution result, full AI review)
// @route   GET /api/history/:id
// @access  Private
const getHistoryItem = asyncHandler(async (req, res) => {
  // Scoping the query to `user: req.user._id` (rather than finding by
  // id alone and checking ownership after) means someone else's
  // analysis id simply doesn't match — a 404, not a 403, so we never
  // confirm to a stranger that a given id exists.
  const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user._id });

  if (!analysis) {
    res.status(404);
    throw new Error('Analysis not found');
  }

  res.status(200).json({ success: true, message: 'Analysis fetched successfully', analysis });
});

// @desc    Delete one analysis from history
// @route   DELETE /api/history/:id
// @access  Private
const deleteHistoryItem = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!analysis) {
    res.status(404);
    throw new Error('Analysis not found');
  }

  res.status(200).json({ success: true, message: 'Analysis deleted successfully' });
});

// @desc    Toggle whether an analysis is bookmarked
// @route   PATCH /api/history/:id/bookmark
// @access  Private
const toggleBookmark = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user._id });

  if (!analysis) {
    res.status(404);
    throw new Error('Analysis not found');
  }

  analysis.isBookmarked = !analysis.isBookmarked;
  await analysis.save();

  // Tiny XP nudge for curating your history — only when bookmarking
  // (not un-bookmarking), so toggling back and forth can't farm XP.
  if (analysis.isBookmarked) {
    awardXp(req.user, XP_RULES.BOOKMARK);
    await req.user.save();
  }

  res.status(200).json({
    success: true,
    message: analysis.isBookmarked ? 'Bookmarked' : 'Bookmark removed',
    isBookmarked: analysis.isBookmarked,
  });
});

// Escapes regex special characters in user search input before it's
// used inside a MongoDB $regex filter, so a search like "a.b(c" can't
// throw or behave like a wildcard pattern.
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { getHistory, getHistoryItem, deleteHistoryItem, toggleBookmark };
