// ============================================================
// RAVIX — Authentication Middleware
// ============================================================

import { sendApiError } from '../utils/apiResponse.js';

export function authenticate(req, res, next) {
  if (req.isAuthenticated?.() && req.user?.discordId) {
    return next();
  }
  return sendApiError(res, 401, 'UNAUTHORIZED', 'Authentication required. Please log in with Discord.');
}
