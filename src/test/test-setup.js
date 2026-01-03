// Try importing your modules
const config = require('../config');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');



// Log the config (should show your env values)
console.log('Config loaded:', config.app.name);

// Test logger
logger.info('Logger is working!');
logger.error('Testing error logging');

// Test ApiError
const error = ApiError.notFound('User not found');
console.log('ApiError:', error.statusCode, error.message);

// If no errors, your setup is correct!
console.log('✅ All utilities working!');