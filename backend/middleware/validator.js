const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Auth validators
const registerValidator = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('referralCode')
    .optional()
    .trim()
    .isLength({ min: 6, max: 20 })
    .withMessage('Invalid referral code'),
  handleValidationErrors
];

const loginValidator = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// KYC validators
const kycSubmitValidator = [
  body('idCardNumber')
    .trim()
    .notEmpty()
    .withMessage('ID card number is required')
    .isLength({ min: 5, max: 50 })
    .withMessage('ID card number must be between 5 and 50 characters'),
  body('idCardAddress')
    .trim()
    .notEmpty()
    .withMessage('ID card address is required'),
  handleValidationErrors
];

// Wallet validators
const depositValidator = [
  body('amount')
    .isFloat({ min: 0.00000001 })
    .withMessage('Amount must be greater than 0'),
  body('method')
    .isIn(['bank', 'crypto'])
    .withMessage('Invalid deposit method'),
  body('currency')
    .optional()
    .isIn(['USDT', 'BTC', 'ETH', 'BNB'])
    .withMessage('Invalid currency'),
  handleValidationErrors
];

const withdrawValidator = [
  body('amount')
    .isFloat({ min: 0.00000001 })
    .withMessage('Amount must be greater than 0'),
  body('method')
    .isIn(['bank', 'crypto'])
    .withMessage('Invalid withdrawal method'),
  body('address')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Wallet address is required for crypto withdrawal'),
  body('currency')
    .optional()
    .isIn(['USDT', 'BTC', 'ETH', 'BNB'])
    .withMessage('Invalid currency'),
  handleValidationErrors
];

// Trading validators
const orderValidator = [
  body('type')
    .isIn(['buy', 'sell'])
    .withMessage('Order type must be buy or sell'),
  body('orderType')
    .optional()
    .isIn(['market', 'limit'])
    .withMessage('Order type must be market or limit'),
  body('symbol')
    .trim()
    .notEmpty()
    .withMessage('Trading pair symbol is required'),
  body('amount')
    .isFloat({ min: 0.00000001 })
    .withMessage('Amount must be greater than 0'),
  body('price')
    .optional()
    .isFloat({ min: 0.00000001 })
    .withMessage('Price must be greater than 0'),
  body('leverage')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Leverage must be between 1 and 100'),
  handleValidationErrors
];

// User profile validators
const updateProfileValidator = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters'),
  body('phoneNumber')
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage('Invalid phone number format'),
  body('permanentAddress')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Address must not exceed 500 characters'),
  handleValidationErrors
];

// Admin validators
const kycReviewValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid KYC ID'),
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('Status must be approved or rejected'),
  body('rejectionReason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Rejection reason must not exceed 500 characters'),
  handleValidationErrors
];

module.exports = {
  registerValidator,
  loginValidator,
  kycSubmitValidator,
  depositValidator,
  withdrawValidator,
  orderValidator,
  updateProfileValidator,
  kycReviewValidator
};
