// ============================================================
// RAVIX — Strict Guild Administrator / Owner Guard
// ============================================================

import { sendApiError } from '../utils/apiResponse.js';

export function requireGuildAdmin(req, res, next) {
  if (req.isGuildAdmin || req.guild?.owner) {
    return next();
  }
  return sendApiError(
    res,
    403,
    'ADMIN_REQUIRED',
    'Only the server owner or members with Administrator permission can perform this action.'
  );
}
