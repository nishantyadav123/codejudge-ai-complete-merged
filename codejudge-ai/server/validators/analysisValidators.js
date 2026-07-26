const { body, validationResult } = require('express-validator');
const { SUPPORTED_LANGUAGES } = require('../config/constants');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
    return;
  }
  next();
};

const analyzeCodeValidation = [
  body('language')
    .trim()
    .isIn(SUPPORTED_LANGUAGES)
    .withMessage(`Language must be one of: ${SUPPORTED_LANGUAGES.join(', ')}`),
  body('code')
    .isString()
    .withMessage('Code must be a string')
    .bail()
    .isLength({ min: 1, max: 20000 })
    .withMessage('Code must be between 1 and 20,000 characters'),
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  // Optional — the frontend passes along the result of the last Judge0
  // run (if any) so Gemini's review can reference real stdout/stderr
  // instead of guessing at runtime behavior.
  body('executionResult').optional().isObject().withMessage('executionResult must be an object'),
  body('executionResult.status').optional().isString(),
  body('executionResult.stdout').optional().isString(),
  body('executionResult.stderr').optional().isString(),
  body('executionResult.timeMs').optional().isNumeric(),
  body('executionResult.memoryKb').optional().isNumeric(),
  handleValidation,
];

module.exports = { analyzeCodeValidation };
