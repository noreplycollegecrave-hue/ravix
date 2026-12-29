# RAVIX — Frontend API Integration & Routing

## Axios Client (`dashboard/src/services/api.js`)
- Base URL: `VITE_API_URL` (falls back to `/api` via Vite dev proxy to `http://localhost:3001`).
- Credentials: `withCredentials: true` for HTTP-only `ravix.sid` session cookies.
- CSRF: `X-CSRF-Token` attached automatically to all `POST`, `PUT`, `PATCH`, and `DELETE` requests from `csrfToken` returned by `GET /auth/me`.
- Envelope: `unwrapData(res)` normalizes both Phase 4 `{ success: true, data, meta }` and legacy flat responses.
- Expiry: `401` redirects users to `/login`.

## Routes (`dashboard/src/App.jsx`)
- Public: `/`, `/login`, `/unauthorized`, `*` (404)
- Authenticated: `/servers`
- Guild-protected (lazy-loaded with `React.lazy` + `Suspense`):
  `/dashboard/:guildId`, `/gaming`, `/players`, `/leaderboard`, `/achievements`, `/economy`, `/moderation`, `/automod`, `/tickets`, `/giveaways`, `/community`, `/analytics`, `/logs`, `/settings`
- Vercel SPA rewrites configured in both `vercel.json` and `dashboard/vercel.json`.
