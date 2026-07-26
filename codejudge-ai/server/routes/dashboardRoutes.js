const express = require('express');
const {
  getStats,
  getRecentAnalyses,
  getBookmarks,
  getProgress,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // every route below requires a logged-in user

router.get('/stats', getStats);
router.get('/recent', getRecentAnalyses);
router.get('/bookmarks', getBookmarks);
router.get('/progress', getProgress);

module.exports = router;
