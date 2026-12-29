// ============================================================
// RAVIX — Zod Request Validation Middleware
// ============================================================

import { sendApiError } from '../utils/apiResponse.js';

export function validateRequest(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      }));
      return sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid request payload.', details);
    }
    req[source] = result.data;
    return next();
  };
}
