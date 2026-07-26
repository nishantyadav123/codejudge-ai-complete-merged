const { param, validationResult } = require('express-validator');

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

const analysisIdParamValidation = [
  param('analysisId').isMongoId().withMessage('Invalid analysis id'),
  handleValidation,
];

module.exports = { analysisIdParamValidation };
