// ============================================================
// RAVIX — CSRF Protection (Synchronizer Token Pattern)
// ============================================================

import crypto from 'crypto';
import { sendApiError } from '../utils/apiResponse.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function ensureCsrfToken(req) {
  if (!req.session) return null;
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return req.session.csrfToken;
}

/**
 * Validates `X-CSRF-Token` header on state-changing requests for authenticated sessions.
 */
export function csrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  const expected = req.session?.csrfToken;
  const provided = req.get('X-CSRF-Token') || req.body?._csrf;

  if (!expected || !provided || typeof provided !== 'string') {
    return sendApiError(res, 403, 'CSRF_INVALID', 'Missing or invalid CSRF token.');
  }

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return sendApiError(res, 403, 'CSRF_INVALID', 'Missing or invalid CSRF token.');
  }

  return next();
}
