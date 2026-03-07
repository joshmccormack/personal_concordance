const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  // Set default error status and message
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';
  
  // Prisma errors
  if (err.code === 'P2025') {
    // Record not found
    statusCode = 404;
    message = 'Resource not found';
  }
  
  if (err.code === 'P2002') {
    // Unique constraint violation
    statusCode = 400;
    message = 'Duplicate field value entered';
  }
  
  if (err.code === 'P2003') {
    // Foreign key constraint violation
    statusCode = 400;
    message = 'Related resource not found';
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Not authorized, token failed';
  }
  
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Not authorized, token expired';
  }
  
  // Send error response
  res.status(statusCode).json({
    message: message,
    error: process.env.NODE_ENV === 'development' ? err.stack : null
  });
};

// Async handler wrapper for route controllers
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  errorHandler,
  asyncHandler
};