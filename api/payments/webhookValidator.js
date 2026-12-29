// ============================================================
// RAVIX SaaS — Cryptographic Webhook Signature Validator
// ============================================================

import crypto from 'crypto';

/**
 * Verifies an HMAC-SHA256 webhook signature using constant-time comparison.
 * Rejects unsigned, tampered, or mismatched webhook requests.
 */
export function verifyHmacSignature({ rawBody, signature, secret }) {
  if (!secret || typeof secret !== 'string') {
    return { valid: false, reason: 'Webhook secret is not configured.' };
  }
  if (!signature || typeof signature !== 'string') {
    return { valid: false, reason: 'Missing webhook signature header.' };
  }

  const bodyBuffer = Buffer.isBuffer(rawBody)
    ? rawBody
    : Buffer.from(typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody ?? {}), 'utf8');

  const expected = crypto.createHmac('sha256', secret).update(bodyBuffer).digest('hex');
  const provided = signature.replace(/^sha256=/i, '').trim();

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(provided, 'utf8');

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: 'Invalid webhook signature.' };
  }

  return { valid: true };
}
