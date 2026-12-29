# RAVIX — Backend API Architecture (Phase 4)

## Express App Factory
`api/index.js` exports `createApiApp({ env, useMemoryStore })` so the API can run in production via `api/server.js` (with MongoDB-backed `connect-mongo` sessions + Socket.IO) or in automated Supertest suites without external credentials.

## Middleware Stack
1. `helmet` security headers
2. Strict CORS allowlist (`api/config/cors.js`, rejects `*` with credentials)
3. JSON / URL-encoded body parsing (`1mb` limit)
4. Rate limiters (`apiRateLimiter` on `/api/`, `authRateLimiter` on `/auth/`)
5. `express-session` (`httpOnly`, `secure` in production, `sameSite`, `rolling`, `ravix.sid`)
6. Passport Discord OAuth2 (`identify`, `guilds` scopes only)
7. Route-level `authenticate`, `csrfProtection`, `requireGuildAccess`, `requireGuildAdmin`, `validateRequest`
8. Central `notFoundHandler` & `errorHandler`

## Standard Response Envelope
- Success: `{ "success": true, "data": {}, "meta": { "page": 1, "limit": 20, "total": 100, "pages": 5 } }`
- Error: `{ "success": false, "error": { "code": "FORBIDDEN", "message": "..." } }`
