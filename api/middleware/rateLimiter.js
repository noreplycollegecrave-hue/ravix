// ============================================================
// RAVIX — Rate Limiting Middleware
// ============================================================

import { rateLimit } from 'express-rate-limit';

export const apiRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60_000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many requests. Please try again later.' },
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 60,
  skip: (req) => req.path === '/me',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'AUTH_RATE_LIMITED', message: 'Too many authentication attempts. Try again shortly.' },
  },
});
