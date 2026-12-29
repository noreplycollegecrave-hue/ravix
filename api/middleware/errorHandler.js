// ============================================================
// RAVIX — Central Express Error Handler
// ============================================================

import { sendApiError } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';

export function notFoundHandler(_req, res) {
  return sendApiError(res, 404, 'NOT_FOUND', 'Route not found.');
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const code = err.code || (status === 403 ? 'FORBIDDEN' : status === 400 ? 'BAD_REQUEST' : 'INTERNAL_ERROR');
  const isProd = process.env.NODE_ENV === 'production';

  logger.error(
    {
      method: req.method,
      path: req.originalUrl,
      status,
      code,
      err: err.message,
    },
    'API request error'
  );

  const message =
    status >= 500 && isProd
      ? 'An internal server error occurred.'
      : err.message || 'An unexpected error occurred.';

  return sendApiError(res, status, code, message);
}
