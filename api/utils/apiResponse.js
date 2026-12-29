// ============================================================
// RAVIX — Standardized API Response Helpers
// ============================================================

export function sendApiSuccess(res, data = {}, { status = 200, meta = undefined } = {}) {
  const body = { success: true, data };
  if (meta !== undefined) body.meta = meta;
  return res.status(status).json(body);
}

export function sendApiError(res, status, code, message, details = undefined) {
  const error = { code, message };
  if (details !== undefined) error.details = details;
  return res.status(status).json({ success: false, error });
}
