// ============================================================
// RAVIX SaaS — Platform Operator Authorization Middleware
// ============================================================

import { sendApiError } from '../utils/apiResponse.js';

export function isPlatformAdminUser(discordId, env = process.env) {
  if (!discordId) return false;
  const allowlist = [
    env.BOT_OWNER_ID,
    ...(env.PLATFORM_OPERATOR_IDS || '').split(','),
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  return allowlist.includes(String(discordId));
}

export function requirePlatformAdmin(req, res, next) {
  if (!req.isAuthenticated?.() || !req.user?.discordId) {
    return sendApiError(res, 401, 'UNAUTHORIZED', 'Authentication required.');
  }
  if (!isPlatformAdminUser(req.user.discordId)) {
    return sendApiError(res, 403, 'PLATFORM_ADMIN_REQUIRED', 'Platform administrator authorization required.');
  }
  return next();
}
