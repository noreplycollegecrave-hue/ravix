import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApiApp } from '../../api/index.js';
import { DISCORD_OAUTH_SCOPES } from '../../api/config/passport.js';
import { createCorsOptions } from '../../api/config/cors.js';
import { settingsPatchSchema } from '../../api/validators/settings.schema.js';
import { parsePagination, buildPaginationMeta, sanitizeSort } from '../../api/utils/pagination.js';
import { csrfProtection } from '../../api/middleware/csrf.js';
import { requireGuildAdmin } from '../../api/middleware/requireGuildAdmin.js';

describe('Phase 4 Backend API & Security', () => {
  const testEnv = {
    NODE_ENV: 'test',
    SESSION_SECRET: 'test-session-secret-that-is-plenty-long-123456',
    DASHBOARD_URL: 'http://localhost:5173',
  };
  const app = createApiApp({ env: testEnv, useMemoryStore: true });

  it('GET /api/ready returns 503 when database is disconnected', async () => {
    const res = await request(app).get('/api/ready');
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_READY');
  });

  it('GET /api/health returns standardized success response without secrets', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('RAVIX API');
    expect(res.body.data.database).toBeDefined();
    expect(JSON.stringify(res.body)).not.toContain(testEnv.SESSION_SECRET);
  });

  it('returns 401 on protected routes when unauthenticated', async () => {
    const me = await request(app).get('/auth/me');
    expect(me.status).toBe(401);
    expect(me.body.success).toBe(false);
    expect(me.body.error.code).toBe('UNAUTHORIZED');

    const overview = await request(app).get('/api/guilds/123456789012345678/overview');
    expect(overview.status).toBe(401);
  });

  it('returns 404 standardized error for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Route not found.' },
    });
  });

  it('requests strictly least-privilege OAuth2 scopes (identify, guilds)', () => {
    expect(DISCORD_OAUTH_SCOPES).toEqual(['identify', 'guilds']);
    expect(DISCORD_OAUTH_SCOPES).not.toContain('email');
  });

  it('enforces strict CORS allowlist and rejects wildcard/unauthorized origins', () => {
    const opts = createCorsOptions({ CORS_ORIGINS: 'https://ravix.gg, *' });
    let blockedErr = null;
    opts.origin('https://evil.example', (err) => { blockedErr = err; });
    expect(blockedErr?.code).toBe('CORS_FORBIDDEN');

    let allowed = false;
    opts.origin('https://ravix.gg', (err, ok) => { allowed = !err && ok; });
    expect(allowed).toBe(true);
  });

  it('rejects missing or mismatched CSRF tokens on state-changing requests', () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) { this.statusCode = code; return this; },
      json(b) { this.body = b; return this; },
    };
    const next = () => { res.statusCode = 200; };

    csrfProtection(
      { method: 'PATCH', session: { csrfToken: 'abc123' }, get: () => 'wrong', body: {} },
      res,
      next
    );
    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe('CSRF_INVALID');

    res.statusCode = 0;
    csrfProtection(
      { method: 'PATCH', session: { csrfToken: 'abc123' }, get: () => 'abc123', body: {} },
      res,
      next
    );
    expect(res.statusCode).toBe(200);
  });

  it('rejects non-admin users in requireGuildAdmin', () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) { this.statusCode = code; return this; },
      json(b) { this.body = b; return this; },
    };
    requireGuildAdmin({ isGuildAdmin: false, guild: { owner: false } }, res, () => {});
    expect(res.statusCode).toBe(403);
    expect(res.body.error.code).toBe('ADMIN_REQUIRED');
  });

  it('validates partial settings patches strictly and rejects unknown keys', () => {
    expect(settingsPatchSchema.safeParse({ prefix: '?' }).success).toBe(true);
    expect(settingsPatchSchema.safeParse({ prefix: '/bad' }).success).toBe(false);
    expect(settingsPatchSchema.safeParse({ balance: 999999 }).success).toBe(false);
  });

  it('caps pagination safely and allowlists sort keys', () => {
    expect(parsePagination({ page: '-5', limit: '9999' })).toEqual({ page: 1, limit: 100, skip: 0 });
    expect(buildPaginationMeta(2, 20, 45)).toEqual({ page: 2, limit: 20, total: 45, pages: 3 });
    expect(sanitizeSort('__proto__', ['createdAt', 'totalXp'])).toBe('createdAt');
    expect(sanitizeSort('totalXp', ['createdAt', 'totalXp'])).toBe('totalXp');
  });

  it('redirects invalid OAuth callback state safely', async () => {
    const res = await request(app).get('/auth/discord/callback?state=forged_state');
    expect(res.status).toBe(302);
    expect(res.headers.location).toContain('error=invalid_state');
  });
});
