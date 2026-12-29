# Changelog

## [10.0.0] - 2026-12-29 (Phase 10: Commercial SaaS Platform & Monetization)
### Added
- Models: `Tenant`, `SubscriptionPlan`, `Subscription`, `SubscriptionEvent`, `Coupon`, `FeatureFlag`
- Payments: `api/payments/paymentProvider.js`, `api/payments/webhookValidator.js` (HMAC-SHA256 constant-time verification)
- SaaS services & middleware: `entitlementService.js`, `couponService.js`, `requirePlatformAdmin.js`
- Routes: `api/routes/saas.routes.js` (`/api/plans`, `/api/guilds/:guildId/subscription`, `/api/guilds/:guildId/entitlements`, `/api/payments/webhook`, `/api/saas-admin/*`)
- Dashboard `PricingPage.jsx` (`/pricing`, `/dashboard/:guildId/pricing`)
- `tests/unit/phase10Saas.test.js`, `docs/SAAS_ARCHITECTURE.md`, `docs/PHASE_10_TEST_REPORT.md`

## [9.0.0] - 2026-12-29 (Phase 9: RAVIX AI)
### Added
- Models: `AIConfiguration`, `AIKnowledgeDocument`, `AIConversation`, `AIUsage`
- AI core (`bot/ai/`): `aiProvider`, `providerFactory`, `promptInjectionProtection`, `aiGuardrails`, `costCalculator`, `conversationMemory`, `knowledgeService`, `moderationAssistant`, `assistantService`
- Command: `/ai ask|reset|help|settings`
- API routes (`api/routes/ai.routes.js`), 9 `ai:*` Socket.IO events
- Dashboard `AIPage.jsx` (`/ai`) wired into `App.jsx` and `Sidebar.jsx`
- `tests/unit/phase9AI.test.js`, `docs/AI_ARCHITECTURE.md`, `docs/PHASE_9_TEST_REPORT.md`

## [8.0.0] - 2026-12-29 (Phase 8: RAVIX Arena)
### Added
- Competitive engines (`bot/games/competitive/`): `ratingEngine`, `bracketEngine`, `matchmakingEngine`, `tradeEngine`
- Models: `PlayerRating`, `Clan`, `Season`, `BattlePassProgress`, `Trade`; evolved `Tournament`
- Arena commands (`bot/commands/arena/`): `/tournament`, `/ranked`, `/clan`, `/battlepass`
- API routes (`api/routes/arena.routes.js`), 14 `arena:*` Socket.IO events in `eventSchemas.js`
- Dashboard `ArenaPage.jsx` (`/arena`) wired into `App.jsx` and `Sidebar.jsx`
- `tests/unit/phase8Arena.test.js` (`95/95` tests passing), `docs/ARENA_SYSTEM.md`, `docs/PHASE_8_TEST_REPORT.md`

## [7.0.0] - 2026-12-29 (Phase 7: Security Audit, QA & Production Infrastructure)
### Added
- `GET /api/ready` database readiness probe (`503 NOT_READY` when disconnected) + Supertest coverage (`90/90` passing)
- `deploy/nginx/ravix.conf` (HTTPS, HSTS, security headers, SPA fallback, API & Socket.IO WebSocket upgrade)
- `.github/workflows/ci.yml` (Node 22 CI: install, Vitest, audit report, dashboard build)
- `scripts/backup/backup-mongo.sh`, `scripts/restore/restore-mongo.sh`, `scripts/health/check-health.sh`
- `docs/SECURITY_AUDIT.md`, `docs/PRODUCTION_DEPLOYMENT.md`, `docs/DISASTER_RECOVERY.md`, `docs/PHASE_7_TEST_REPORT.md`

### Changed
- Hardened `ecosystem.config.cjs` (removed unnecessary `--experimental-vm-modules`, added `kill_timeout: 10000`, `LOG_LEVEL: 'info'`)

## [6.0.0] - 2026-12-29 (Phase 6: Real-Time Systems, Socket.IO & Live Analytics)
### Added
- Models: `Notification`, `AnalyticsSnapshot`, `OutboxEvent`
- Real-time server (`api/realtime/`): `eventSchemas`, `roomManager`, `rateLimiter`, `socketAuth`, `eventPublisher` (outbox pattern), `socketServer`
- Routes (`api/routes/phase6.routes.js`): notifications (list/read/read-all), analytics snapshots, operator-only `/api/system/health`
- Dashboard Socket.IO client & `useRealtimeGuild` hook (`dashboard/src/realtime/`)
- `tests/unit/phase6Realtime.test.js` (`89/89` tests passing)
- `docs/REALTIME_ARCHITECTURE.md`, `docs/PHASE_6_TEST_REPORT.md`

## [5.0.0] - 2026-12-29 (Phase 5: React Web Dashboard)
### Added
- TanStack Query provider, lazy-loaded route code splitting, and `NotFoundPage` in `dashboard/src/App.jsx`
- Public SaaS `LandingPage.jsx` with RAVIX cyber-fox logo & banner
- `CommunityHubPage.jsx` (polls, suggestions approve/reject, scheduled events)
- `AnalyticsPage.jsx` (Recharts `AreaChart` for 24h / 7d / 30d activity)
- CSRF token attachment (`X-CSRF-Token`) and Phase 4 `{ success, data, meta }` unwrap helper in `dashboard/src/services/api.js` and `useAuth.jsx`
- RAVIX cyber-fox favicon/branding in `dashboard/index.html` and `Sidebar.jsx`
- `docs/FRONTEND_ARCHITECTURE.md` and `docs/PHASE_5_TEST_REPORT.md`

## [4.0.0] - 2026-12-29 (Phase 4: Backend API & Discord OAuth2)
### Added
- Express app factory (`api/index.js`), strict CORS (`api/config/cors.js`), secure session config (`api/config/session.js`), least-privilege Passport strategy (`api/config/passport.js`)
- Security middleware: `authenticate`, `requireGuildAccess`, `requireGuildAdmin`, `validateRequest`, `csrfProtection`, `apiRateLimiter`/`authRateLimiter`, `errorHandler`
- Hardened OAuth2 routes (`api/routes/auth.routes.js`) with timing-safe CSRF state & session regeneration
- Phase 4 routes (`api/routes/phase4.routes.js`): status, overview, settings, automod, shop, polls, suggestions, events, analytics, logs
- `GET /api/health` and standardized response envelope (`{ success, data, meta }` / `{ success: false, error }`)
- OpenAPI 3.1 spec (`docs/openapi.json`) and Phase 4 docs
- Vitest + Supertest integration suite (`84/84` tests passing)

## [3.1.0] - 2026-12-29 (Dynamic Per-Server Prefix System)
### Added
- `bot/services/prefixService.js` — per-guild prefix CRUD, strict validation, Owner/Admin-only authorization, bounded TTL cache, DB error fallback
- `bot/commands/utility/prefix.js` — `/prefix view|set|reset` with audit logging
- `bot/handlers/prefixHandler.js` — message-to-command adapter reusing existing slash commands, cooldowns, and permissions
- Opt-in `ENABLE_PREFIX_COMMANDS` / `ENABLE_MESSAGE_CONTENT_INTENT` env flags
- `tests/unit/prefixSystem.test.js` (`74/74` tests passing)
- `docs/PREFIX_SYSTEM.md`, `docs/PREFIX_CONFIGURATION.md`, `docs/PREFIX_TEST_REPORT.md`

## [3.0.0] - 2026-12-29 (Phase 3: Server Management Engine)
### Added
- Models: `AutomodConfig`, `GiveawayEntry`, `ServerEvent`, `TemporaryVoiceChannel`, `ScheduledJob`
- Services: `warningService`, `antiRaidService`, `lockdownService`, `automodService`, `welcomeService`, `eventService`, `temporaryVoiceService`, `auditLogService`, `schedulerService`
- Commands: `/purge`, `/automod`, `/filters`, `/lockdown`, `/welcome`, `/goodbye`, `/event`, `/role`, `/serverlog`, `/voiceconfig`, `/voiceinfo`
- Events: `voiceStateUpdate`, `channelCreate`, `channelDelete`, `roleCreate`, `roleDelete`
- Persistent MongoDB-backed job scheduler wired into `clientReady` and graceful shutdown
- Pretty RAVIX-colored Pino dev logger and `clientReady` rename (no deprecation warning)
- Phase 3 Vitest suites (`68/68` tests passing)

## [2.0.0] - 2026-12-29 (Phase 2: Gaming Engine)
- Pure game engines, multiplayer session/challenge managers, centralized XP/economy/achievement/leaderboard/reward services, and Phase 2 commands/docs.

## [1.0.0] - 2026-12-29 (Phase 1: Discord Bot Core)
- Modular `bot/core/*`, `bot/handlers/*`, Pino logging, Zod env validation, Vitest suite, and utility/owner commands.
