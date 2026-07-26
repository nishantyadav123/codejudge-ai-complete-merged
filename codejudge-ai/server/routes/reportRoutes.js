const express = require('express');
const { downloadReport } = require('../controllers/reportController');
const { analysisIdParamValidation } = require('../validators/reportValidators');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/:analysisId/download', analysisIdParamValidation, downloadReport);

module.exports = router;
