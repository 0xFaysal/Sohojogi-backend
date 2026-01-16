/**
 * Helper Utilities
 * ================
 * Common utility functions used across the application
 */

const crypto = require('crypto');

/**
 * Generate a unique code with optional prefix
 * @param {string} prefix - Optional prefix for the code
 * @param {number} length - Length of random portion (default: 12)
 * @returns {string} Generated code
 */
function generateCode(prefix = '', length = 12) {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .toUpperCase()
    .slice(0, length);
  
  if (prefix) {
    return `${prefix}-${timestamp}-${random}`;
  }
  return `${timestamp}${random}`;
}

/**
 * Generate a random alphanumeric string
 * @param {number} length - Length of the string
 * @returns {string} Random string
 */
function generateRandomString(length = 16) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  const randomBytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    result += chars[randomBytes[i] % chars.length];
  }
  return result;
}

/**
 * Generate a random numeric OTP
 * @param {number} length - Length of OTP (default: 6)
 * @returns {string} OTP code
 */
function generateOTP(length = 6) {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return Math.floor(min + Math.random() * (max - min + 1)).toString();
}

/**
 * Hash a string using SHA256
 * @param {string} str - String to hash
 * @returns {string} Hashed string
 */
function hashString(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

/**
 * Mask sensitive data (email, phone)
 * @param {string} value - Value to mask
 * @param {string} type - Type of data ('email' or 'phone')
 * @returns {string} Masked value
 */
function maskSensitiveData(value, type = 'email') {
  if (!value) return '';
  
  if (type === 'email') {
    const [local, domain] = value.split('@');
    if (!domain) return value;
    const maskedLocal = local.length > 2 
      ? local[0] + '*'.repeat(local.length - 2) + local[local.length - 1]
      : '*'.repeat(local.length);
    return `${maskedLocal}@${domain}`;
  }
  
  if (type === 'phone') {
    if (value.length <= 4) return '*'.repeat(value.length);
    return '*'.repeat(value.length - 4) + value.slice(-4);
  }
  
  return value;
}

/**
 * Format currency amount
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: BDT)
 * @returns {string} Formatted amount
 */
function formatCurrency(amount, currency = 'BDT') {
  const symbols = {
    BDT: '৳',
    USD: '$',
    EUR: '€'
  };
  const symbol = symbols[currency] || currency;
  return `${symbol}${parseFloat(amount).toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Parse pagination parameters
 * @param {object} query - Query parameters
 * @param {object} defaults - Default values
 * @returns {object} Parsed pagination
 */
function parsePagination(query, defaults = { page: 1, limit: 20, maxLimit: 100 }) {
  let page = parseInt(query.page) || defaults.page;
  let limit = parseInt(query.limit) || defaults.limit;
  
  page = Math.max(1, page);
  limit = Math.min(Math.max(1, limit), defaults.maxLimit);
  
  const offset = (page - 1) * limit;
  
  return { page, limit, offset };
}

/**
 * Build pagination metadata
 * @param {number} total - Total count
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {object} Pagination metadata
 */
function buildPaginationMeta(total, page, limit) {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1
  };
}

/**
 * Sanitize object by removing null/undefined values
 * @param {object} obj - Object to sanitize
 * @returns {object} Sanitized object
 */
function sanitizeObject(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

/**
 * Sleep for specified milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} Promise that resolves after delay
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  generateCode,
  generateRandomString,
  generateOTP,
  hashString,
  maskSensitiveData,
  formatCurrency,
  parsePagination,
  buildPaginationMeta,
  sanitizeObject,
  sleep
};
