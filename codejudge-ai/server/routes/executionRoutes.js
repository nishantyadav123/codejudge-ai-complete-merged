const express = require('express');
const { runCode } = require('../controllers/executionController');
const { runCodeValidation } = require('../validators/executionValidators');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/run', runCodeValidation, runCode);

module.exports = router;
