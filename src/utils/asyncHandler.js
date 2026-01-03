// This is a higher-order function that wraps async functions

const asyncHandler = (fn) => (req, res, next) => {
    
  return Promise.resolve(fn(req, res, next)).catch(next)

  // This catches any error and passes to Express error handler


};

// Export it
module.exports = { asyncHandler };