const express = require('express');
const { analyzeCode } = require('../controllers/analysisController');
const { analyzeCodeValidation } = require('../validators/analysisValidators');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/analyze', analyzeCodeValidation, analyzeCode);

module.exports = router;
