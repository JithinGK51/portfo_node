const { body, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateUserRegistration = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  handleValidationErrors
];

// User login validation
const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Project validation
const validateProject = [
  body('title')
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters')
    .trim(),
  body('description')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters')
    .trim(),
  body('shortDescription')
    .isLength({ min: 1, max: 200 })
    .withMessage('Short description must be between 1 and 200 characters')
    .trim(),
  body('technologies')
    .isArray({ min: 1 })
    .withMessage('At least one technology is required'),
  body('technologies.*')
    .isLength({ min: 1, max: 50 })
    .withMessage('Each technology must be between 1 and 50 characters')
    .trim(),
  body('category')
    .isIn(['web', 'mobile', 'desktop', 'game', 'other'])
    .withMessage('Invalid category'),
  body('status')
    .isIn(['completed', 'in-progress', 'planned'])
    .withMessage('Invalid status'),
  handleValidationErrors
];

// Contact form validation
const validateContact = [
  body('name')
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters')
    .trim(),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('message')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
    .trim(),
  body('inquiryType')
    .optional()
    .isIn(['general', 'freelance', 'collaboration', 'job', 'other'])
    .withMessage('Invalid inquiry type'),
  handleValidationErrors
];

// Cursor config validation
const validateCursorConfig = [
  body('name')
    .isLength({ min: 1, max: 50 })
    .withMessage('Name must be between 1 and 50 characters')
    .trim(),
  body('type')
    .isIn(['circle', 'glow', '3d', 'trail', 'custom'])
    .withMessage('Invalid cursor type'),
  body('settings.size')
    .optional()
    .isInt({ min: 5, max: 100 })
    .withMessage('Size must be between 5 and 100'),
  body('settings.color.light')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Light color must be a valid hex color'),
  body('settings.color.dark')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Dark color must be a valid hex color'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateProject,
  validateContact,
  validateCursorConfig
};
