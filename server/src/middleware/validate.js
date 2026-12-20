import { validationResult } from 'express-validator';

/**
 * Collect express-validator results and return a consistent JSON error response:
 * { message, errors: [{ field, message }] }
 */
export function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((err) => ({
    field: err.path || err.param || 'input',
    message: err.msg,
  }));

  return res.status(400).json({
    message: errors[0]?.message || 'Validation failed.',
    errors,
  });
}
