# RAVIX — API Endpoints & Security Summary (Phase 4)

## Health & Auth
- `GET /api/health` (and `/health`) — API status, DB connection state, version, uptime
- `GET /auth/discord` — Start OAuth2 login (`crypto.randomBytes(32)` CSRF state)
- `GET /auth/discord/callback` — Timing-safe state check, `session.regenerate()` (anti-fixation)
- `GET /auth/me` — Sanitized user profile + `csrfToken`
- `POST /auth/logout` — CSRF-protected session destroy + cookie clear

## Guild Management (all require auth + server-side Discord guild access)
- `GET /api/guilds` — Manageable guilds where RAVIX is installed
- `GET /api/guilds/:guildId/status` — Bot install status & admin flag
- `GET /api/guilds/:guildId/overview` — Live aggregated stats (no hardcoded values)
- `GET /api/guilds/:guildId/settings` & `PATCH /api/guilds/:guildId/settings` — Partial Zod-validated updates; prefix requires Owner/Admin; invalidates prefix cache
- `GET /api/guilds/:guildId/automod` & `PATCH /api/guilds/:guildId/automod` — Partial dot-notation AutoMod updates
- `GET /api/guilds/:guildId/gaming`, `PATCH`, `/players`, `/leaderboard`, `/game-history`
- `GET /api/guilds/:guildId/moderation`, `PATCH`, `/moderation/logs`, `/moderation/warnings`
- `GET /api/guilds/:guildId/economy`, `PATCH`, `/transactions`, `/shop`, `/economy/wallets`
- `GET /api/guilds/:guildId/tickets`, `PATCH /api/guilds/:guildId/tickets/:ticketId`
- `GET /api/guilds/:guildId/giveaways`, `PATCH /api/guilds/:guildId/giveaways/:giveawayId`
- `GET /api/guilds/:guildId/polls`, `POST /api/guilds/:guildId/polls`
- `GET /api/guilds/:guildId/suggestions`, `PATCH /api/guilds/:guildId/suggestions/:suggestionId`
- `GET /api/guilds/:guildId/events`, `POST /api/guilds/:guildId/events`
- `GET /api/guilds/:guildId/analytics?range=24h|7d|30d`
- `GET /api/guilds/:guildId/logs`
