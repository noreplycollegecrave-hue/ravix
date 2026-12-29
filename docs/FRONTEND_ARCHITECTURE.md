# RAVIX — React Web Dashboard Architecture (Phase 5)

## Location
The dashboard lives in `dashboard/` (existing React 18 + Vite 6 + Tailwind CSS app — no duplicate `web/` folder created).

## Key Additions (Phase 5)
- **TanStack Query (`@tanstack/react-query`)** configured in `dashboard/src/App.jsx` with `staleTime: 30s`, `retry: 1`, and lazy-loaded route code splitting (`React.lazy` + `Suspense`).
- **CSRF & Phase 4 Envelope** in `dashboard/src/services/api.js` and `dashboard/src/hooks/useAuth.jsx`:
  - Reads `csrfToken` from `GET /auth/me` and attaches `X-CSRF-Token` on all `POST`/`PUT`/`PATCH`/`DELETE` requests.
  - `unwrapData()` handles both Phase 4 `{ success: true, data, meta }` and legacy flat responses seamlessly.
- **Public Landing Page** (`dashboard/src/pages/LandingPage.jsx`) featuring the RAVIX cyber-fox logo (`/ravix-logo.jpg`) and banner (`/ravix-banner.jpg`), Features, Games Showcase, Community, CTA, and Footer.
- **Community Hub** (`dashboard/src/pages/CommunityHubPage.jsx`) managing Polls, Suggestions (approve/reject), and Scheduled Events via `communityApi`.
- **Analytics** (`dashboard/src/pages/AnalyticsPage.jsx`) with Recharts `AreaChart` connected to `GET /api/guilds/:guildId/analytics?range=24h|7d|30d`.
- **Branding** wired into `dashboard/index.html` favicon/metadata and `Sidebar.jsx`.

## Build & Dev Commands
```bash
cd dashboard
npm install
npm run dev     # http://localhost:5173 (proxies /api and /auth to :3001)
npm run build   # production build -> dashboard/dist
```
