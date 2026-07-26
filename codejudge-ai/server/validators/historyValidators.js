const { query, param, validationResult } = require('express-validator');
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

const listHistoryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1-50'),
  query('language').optional().isIn(SUPPORTED_LANGUAGES).withMessage('Invalid language filter'),
  query('bookmarked').optional().isBoolean().withMessage('bookmarked must be true or false'),
  query('search').optional().isString().isLength({ max: 100 }),
  query('sort')
    .optional()
    .isIn(['newest', 'oldest', 'scoreHigh', 'scoreLow'])
    .withMessage('sort must be one of: newest, oldest, scoreHigh, scoreLow'),
  handleValidation,
];

const idParamValidation = [
  param('id').isMongoId().withMessage('Invalid analysis id'),
  handleValidation,
];

module.exports = { listHistoryValidation, idParamValidation };
