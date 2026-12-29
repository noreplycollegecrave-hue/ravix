// ============================================================
// RAVIX — Secure Session Configuration
// ============================================================

import session from 'express-session';
import MongoStore from 'connect-mongo';

export function createSessionMiddleware(env = process.env, { useMemoryStore = false } = {}) {
  const isProd = env.NODE_ENV === 'production';
  const secret = env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET is required');
  }

  const options = {
    name: 'ravix.sid',
    secret,
    proxy: isProd || env.TRUST_PROXY === '1' || env.TRUST_PROXY === 'true',
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  };

  if (!useMemoryStore && env.MONGODB_URI) {
    options.store = MongoStore.create({
      mongoUrl: env.MONGODB_URI,
      touchAfter: 24 * 3600,
      ttl: 7 * 24 * 60 * 60,
    });
  }

  return session(options);
}
