/**
 * 404 handler for unknown API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

/**
 * Central Express error handler.
 * ANONYMITY GUARANTEE: Never logs request bodies, headers, or IP addresses.
 * Hides stack traces in production.
 */
export function errorHandler(err, req, res, next) {
  // Handle malformed JSON request bodies cleanly
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({ message: 'Invalid ID format.' });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      message: errors[0]?.message || 'Invalid data submitted.',
      errors,
    });
  }

  // Mongo duplicate key error
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate entry already exists.' });
  }

  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  // Log only safe metadata (never req.body, never req.ip)
  if (!isProd) {
    console.error(`[Error] ${statusCode} ${req.method} ${req.path}: ${err.message}`);
  } else {
    console.error(`[Error] ${statusCode} ${req.method} ${req.path}`);
  }

  return res.status(statusCode).json({
    message: statusCode >= 500 && isProd ? 'An unexpected server error occurred.' : err.message || 'Server error.',
    ...(isProd ? {} : { stack: err.stack }),
  });
}
