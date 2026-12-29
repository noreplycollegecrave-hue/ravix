# RAVIX — Phase 4 Test Report

**Date:** 2026-12-29
**Runner:** Vitest v5.1.2 + Supertest
**Command:** `npm test` (`vitest run`)

## Results

| Metric | Value |
|--------|-------|
| Test Files | 15 passed (15) |
| Total Tests | 84 passed (84) |
| Failed | 0 |
| Skipped | 0 |
| Duration | 1.07 s |

## `tests/integration/api.test.js` (10 tests)
- `GET /api/health` returns standardized envelope with DB status and zero secret leakage.
- Protected endpoints (`/auth/me`, `/api/guilds/:guildId/overview`) return `401 UNAUTHORIZED` when unauthenticated.
- Unknown routes return standardized `404 NOT_FOUND`.
- Discord OAuth2 requests strictly `['identify', 'guilds']` (no `email`).
- Strict CORS allowlist rejects `*` and unauthorized origins (`CORS_FORBIDDEN`).
- Synchronizer CSRF middleware rejects missing/mismatched tokens and accepts valid ones.
- `requireGuildAdmin` rejects non-admin users (`403 ADMIN_REQUIRED`).
- `settingsPatchSchema` allows valid partial prefix updates and rejects `/bad` or unknown fields like `balance`.
- Pagination safely caps `limit` and allowlists sort keys against prototype pollution.
- Forged OAuth2 callback state redirects safely with `error=invalid_state`.

## Limitations
- End-to-end live Discord OAuth2 browser redirect and live MongoDB `connect-mongo` session store tests require `DISCORD_CLIENT_SECRET` and `DISCORD_CALLBACK_URL` registered in the Discord Developer Portal.
