// 1. Create a class ApiError that extends Error

class ApiError extends Error {
  // 2. Constructor takes: statusCode, message, errors (array), stack
  constructor(statusCode, message, errors = [], stack = '') {
    // Call super(message)
    super(message);
    // Set this.statusCode
    this.statusCode = statusCode;
    // Set this.errors (for validation errors array)
    this.errors = errors;
    // Set this.success = false
    this.success = false;
    // Set this.isOperational = true (marks it as a known/expected error)
    this.isOperational = true;
    // Handle stack trace:
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  // 3. Add static factory methods for common HTTP errors:

  static badRequest(message = 'Bad Request', errors = []) {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Unauthorized') {
    return new ApiError(401, message)

  }

  static forbidden(message = 'Forbidden') {
    return new ApiError(403, message)
  }

  static notFound(message = 'Not Found') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Conflict') {
    return new ApiError(409, message); // for duplicate entries
  }

  static tooManyRequests(message = 'Too Many Requests') {
    return new ApiError(429, message); // for rate limiting
  }

  static internal(message = 'Internal Server Error') {
    return new ApiError(500, message);
  }
}

// 4. Export the class
module.exports = ApiError;