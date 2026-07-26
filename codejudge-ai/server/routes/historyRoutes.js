const express = require('express');
const {
  getHistory,
  getHistoryItem,
  deleteHistoryItem,
  toggleBookmark,
} = require('../controllers/historyController');
const { listHistoryValidation, idParamValidation } = require('../validators/historyValidators');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', listHistoryValidation, getHistory);
router.get('/:id', idParamValidation, getHistoryItem);
router.delete('/:id', idParamValidation, deleteHistoryItem);
router.patch('/:id/bookmark', idParamValidation, toggleBookmark);

module.exports = router;
