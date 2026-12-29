# RAVIX — Remaining Work & Milestone Plan

**Audit Date:** 2026-12-29
**Note:** No missing features were implemented during this audit. This backlog awaits explicit authorization.

## Milestone 1 — Critical Security & Integrity
- **P4-004 (CRITICAL):** Add `csrfProtection` and Zod `validateRequest` schemas to the 6 legacy API route files (`api/routes/guilds.js`, `gaming.js`, `moderation.js`, `economy.js`, `tickets.js`, `giveaways.js`) and consolidate `api/middleware/auth.js` → `authenticate.js`.
- **P7-001 (CRITICAL):** Rotate MongoDB Atlas password for `contactsachiny_db_user` (shared in an earlier chat session).
- **P7-005 (CRITICAL):** Remediate `npm audit --omit=dev` advisories: plan major upgrades for `mongoose@9.x`, `connect-mongo@6.x`, and `react-router-dom@7.x`.
- **P10-003 (CRITICAL):** Extend `POST /api/payments/webhook` to apply verified event transitions (`active`, `past_due`, `canceled`) to `Subscription` records atomically.
- **P10-004 (CRITICAL):** Implement a concrete Stripe Billing (or approved provider) adapter in `api/payments/paymentProvider.js` plus checkout/portal/refund/cancellation routes, verified in sandbox mode.

## Milestone 2 — Live Integrations & E2E Verification
- **P9-004 (HIGH):** Implement a concrete HTTP LLM provider adapter in `bot/ai/providers/providerFactory.js` (currently returns `DisabledAIProvider` even when env keys are set).
- **P5-006 (HIGH):** Verify deployed Vercel dashboard against a live HTTPS backend API and real Discord OAuth2 callback.
- **P7-002 (HIGH):** Execute a real staging VPS deployment with Nginx, TLS, PM2, and MongoDB backup/restore drill.
- **P7-004 (MEDIUM):** Add Playwright E2E tests and basic load testing.

## Milestone 3 — Extended Feature Parity (Phases 8 & 10)
- **P8-004 (MEDIUM):** Create extended Arena commands (`/team`, `/room`, `/season`, `/missions`, `/cosmetics`, `/trade`) and backing models (`Mission`, `Cosmetic`).
- **P8-005 (MEDIUM):** Add authenticated mutating endpoints (POST/PATCH/DELETE + CSRF + Zod) to `api/routes/arena.routes.js`.
- **P10-005 (MEDIUM):** Add missing Phase 10 billing models (`Payment`, `Invoice`, `Refund`, `UsageRecord`, `PlatformAdmin`).
- **P10-006 (MEDIUM):** Add dedicated SaaS Admin Dashboard and Revenue Analytics UI pages.

## Milestone 4 — Cleanup & Technical Debt
- Remove duplicate legacy files: `api/routes/auth.js`, `api/middleware/passport.js`, `api/middleware/validate.js`, `api/sockets/index.js`, `bot/deploy-commands.js`, `bot/utils/commandLoader.js`, `bot/services/database.js`, `bot/services/automodService.js`, `bot/services/economyService.js`.
- Remove unused duplicate packages (`winston`, `joi`, `jest`) from `package.json`.
- Refresh `docs/openapi.json` to cover Phases 6, 8, 9, and 10 routes.
- Wire `docs/audit/master-checklist.json` into a read-only **Project Audit** admin page inside `dashboard/` once approved.

## Detailed Backlog Table

| ID | Phase | Priority | Status | Feature | Remaining Work |
|---|---|---|---|---|---|
| P4-004 | Phase 4 | CRITICAL | PARTIALLY IMPLEMENTED | CSRF Protection Across All Mutating Routes | Add csrfProtection to legacy mutating routes: guilds.js, gaming.js, moderation.js, economy.js, tickets.js, giveaways.js |
| P7-001 | Phase 7 | CRITICAL | VERIFIED COMPLETE | Secret Management & .gitignore Protection | Rotate MongoDB Atlas password shared in earlier chat session |
| P7-005 | Phase 7 | CRITICAL | BROKEN | Dependency Vulnerability Remediation | Plan breaking upgrade path to mongoose@9, connect-mongo@6, react-router-dom@7 |
| P10-003 | Phase 10 | CRITICAL | PARTIALLY IMPLEMENTED | Webhook Signature Verification & Event Idempotency | Add webhook event handlers to transition Subscription status (active/past_due/canceled) on verified events |
| P10-004 | Phase 10 | CRITICAL | NOT STARTED | Live Payment Provider Integration (Stripe Checkout/Portal/Refunds) | Implement concrete StripeProvider adapter, checkout/portal/cancel/refund endpoints, and sandbox verification |
| P1-012 | Phase 1 | HIGH | VERIFIED COMPLETE | Dynamic Per-Server Prefix System | Requires ENABLE_PREFIX_COMMANDS + MessageContent intent enabled in Discord Developer Portal |
| P2-002 | Phase 2 | HIGH | IMPLEMENTED | Multiplayer Session & Turn Manager | Add end-to-end Discord multiplayer restart recovery test |
| P2-004 | Phase 2 | HIGH | VERIFIED COMPLETE | Economy Engine (Balance, Daily, Weekly, Work, Pay, Transfer, Transactions) | Consolidate duplicate bot/services/economyService.js |
| P3-003 | Phase 3 | HIGH | VERIFIED COMPLETE | Automod, Filters, Anti-Raid & Lockdown | Remove duplicate legacy bot/services/automodService.js |
| P3-006 | Phase 3 | HIGH | IMPLEMENTED | Giveaway System & Scheduler | Add scheduled giveaway end recovery test |
| P4-002 | Phase 4 | HIGH | VERIFIED COMPLETE | Discord OAuth2 Authentication & MongoDB Sessions | Remove legacy api/routes/auth.js & api/middleware/passport.js |
| P4-003 | Phase 4 | HIGH | VERIFIED COMPLETE | Guild Selection, Authorization & RBAC Middleware | Consolidate legacy api/middleware/auth.js |
| P4-005 | Phase 4 | HIGH | INTEGRATED | Core REST Endpoints (Overview, Gaming, Moderation, Economy, Tickets, Giveaways, Community, Settings) | Add Zod validateRequest schemas to legacy route files |
| P5-002 | Phase 5 | HIGH | VERIFIED COMPLETE | Landing, Login, Server Select & Error Pages | Run Playwright E2E once Chrome/live API URL is configured |
| P5-003 | Phase 5 | HIGH | INTEGRATED | Overview, Gaming, Players, Leaderboard & Achievements Pages | Add React Testing Library / Playwright E2E tests |
| P5-004 | Phase 5 | HIGH | INTEGRATED | Moderation, AutoMod, Economy, Tickets, Giveaways & Community Hub Pages | Add Playwright E2E mutation verification against staging API |
| P5-005 | Phase 5 | HIGH | INTEGRATED | Settings, Server Logs & Analytics Pages | Verify live form save behavior with authenticated staging session |
| P5-006 | Phase 5 | HIGH | UNVERIFIED | Live Vercel / Production API End-to-End Verification | Verify deployed frontend talks to deployed HTTPS backend with live Discord OAuth2 callback |
| P6-001 | Phase 6 | HIGH | VERIFIED COMPLETE | Socket.IO Server, Auth & Guild Room Isolation | Remove legacy api/sockets/index.js |
| P6-004 | Phase 6 | HIGH | INTEGRATED | React Socket.IO Client & Query Invalidation Hook | Add multi-client Socket.IO E2E reconnection test |
| P7-002 | Phase 7 | HIGH | IMPLEMENTED | PM2, Nginx, CI/CD & Backup/Restore/Health Scripts | Execute live staging deployment, TLS setup, and restore drill |
| P7-003 | Phase 7 | HIGH | VERIFIED COMPLETE | Automated Unit & Integration Tests (Vitest) | Remove unused jest devDependency from package.json |
| P8-003 | Phase 8 | HIGH | IMPLEMENTED | Core Arena Commands (/tournament, /ranked, /clan, /battlepass) | Add end-to-end tournament dispute & match-result workflow tests |
| P9-003 | Phase 9 | HIGH | IMPLEMENTED | AI Services (Assistant, Knowledge Base, Moderation Advisory, Memory) | Add embedding/vector search backend for large knowledge bases |
| P9-004 | Phase 9 | HIGH | NOT STARTED | Concrete Live LLM Provider Adapter | Implement concrete HTTP LLM adapter (OpenAI/Gemini/Anthropic) in providerFactory.js |
| P1-010 | Phase 1 | MEDIUM | VERIFIED COMPLETE | Graceful Shutdown & Health Endpoint | Add automated shutdown integration test |
| P2-005 | Phase 2 | MEDIUM | IMPLEMENTED | Shop & Inventory Commands | Add dedicated unit tests for purchase atomicity |
| P3-004 | Phase 3 | MEDIUM | IMPLEMENTED | Welcome, Goodbye & Auto-Roles | Add live guildMemberAdd/Remove integration tests |
| P3-007 | Phase 3 | MEDIUM | IMPLEMENTED | Polls, Suggestions & Server Events | Add interaction-level tests for poll voting & suggestion status |
| P3-008 | Phase 3 | MEDIUM | IMPLEMENTED | Temporary Voice Channels & Voice Info | Add voiceStateUpdate unit tests |
| P3-009 | Phase 3 | MEDIUM | IMPLEMENTED | Audit & Server Event Logging | Add messageDelete/messageUpdate/guildMemberUpdate event handlers if required |
| P4-006 | Phase 4 | MEDIUM | IMPLEMENTED | OpenAPI Specification & Pagination Utilities | Update OpenAPI spec with Phases 6, 8, 9, and 10 endpoints |
| P7-004 | Phase 7 | MEDIUM | NOT STARTED | E2E (Playwright) & Load Testing | Add Playwright E2E suite and k6/autocannon load tests |
| P8-004 | Phase 8 | MEDIUM | NOT STARTED | Extended Arena Commands (/team, /room, /season, /missions, /cosmetics, /trade) | Create bot/commands/arena/{team,room,season,missions,cosmetics,trade}.js and backing models (Mission, Cosmetic) |
| P8-005 | Phase 8 | MEDIUM | PARTIALLY IMPLEMENTED | Arena API Routes (Read-Only vs Mutations) | Add POST/PATCH/DELETE mutations with CSRF + Zod validation for tournaments, clans, trades |
| P8-006 | Phase 8 | MEDIUM | INTEGRATED | Arena Dashboard Page | Add tournament creation/management UI once API mutations exist |
| P9-005 | Phase 9 | MEDIUM | INTEGRATED | AI Bot Command (/ai) & Dashboard AI Page | Verify live chat UX once live LLM provider adapter is wired |
| P10-005 | Phase 10 | MEDIUM | NOT STARTED | Missing Billing Models (Payment, Invoice, Refund, UsageRecord, PlatformAdmin) | Create database/models/{Payment,Invoice,Refund,UsageRecord,PlatformAdmin}.js |
| P10-006 | Phase 10 | MEDIUM | IMPLEMENTED | Platform Admin API & Pricing Page UI | Build dedicated SaaS Admin Dashboard & Revenue Analytics UI pages |
| P1-013 | Phase 1 | LOW | PARTIALLY IMPLEMENTED | Legacy Bot File Cleanup | Remove or deprecate duplicate legacy files |
| P6-005 | Phase 6 | LOW | NOT STARTED | Multi-Instance Redis Adapter | Add @socket.io/redis-adapter if scaling beyond single API instance |
