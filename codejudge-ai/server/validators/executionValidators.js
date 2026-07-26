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

const runCodeValidation = [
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
  body('stdin')
    .optional()
    .isString()
    .withMessage('stdin must be a string')
    .isLength({ max: 5000 })
    .withMessage('stdin cannot exceed 5,000 characters'),
  handleValidation,
];

module.exports = { runCodeValidation };
