// ============================================================
// RAVIX — Strict CORS Allowlist Configuration
// ============================================================

export function createCorsOptions(env = process.env) {
  const rawOrigins = env.CORS_ORIGINS || env.DASHBOARD_URL || 'http://localhost:5173';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o && o !== '*'); // Never allow wildcard CORS with credentials

  return {
    origin(origin, callback) {
      // Allow non-browser requests (curl, server-to-server, supertest) with no Origin header
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      const err = new Error('CORS origin not allowed');
      err.status = 403;
      err.code = 'CORS_FORBIDDEN';
      return callback(err, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  };
}
