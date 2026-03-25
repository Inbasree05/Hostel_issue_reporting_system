// Backend utility functions

/**
 * Generate JWT token
 */
const jwt = require('jsonwebtoken');

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * Send error response
 */
const sendErrorResponse = (res, statusCode, message, error = null) => {
  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { error }),
  });
};

/**
 * Send success response
 */
const sendSuccessResponse = (res, statusCode, message, data = null) => {
  res.status(statusCode).json({
    message,
    ...(data && { data }),
  });
};

/**
 * Validate ObjectId
 */
const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * Sanitize user object (remove password)
 */
const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.password;
  return userObj;
};

/**
 * Get pagination params
 */
const getPaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, parseInt(query.limit) || 10);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

/**
 * Format api response with pagination
 */
const formatPaginatedResponse = (data, page, limit, total) => {
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

module.exports = {
  generateToken,
  sendErrorResponse,
  sendSuccessResponse,
  isValidObjectId,
  sanitizeUser,
  getPaginationParams,
  formatPaginatedResponse,
};
