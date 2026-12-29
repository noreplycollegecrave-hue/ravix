# RAVIX — Real-Time Architecture & Live Analytics (Phase 6)

## Architecture Flow
```text
Discord Bot / API Services
        │
        ▼
OutboxEvent (MongoDB transactional outbox)
        │  (delivered every 5s with retry tracking)
        ▼
eventPublisher.js (Zod validation + secret/transcript stripping + bounded dedupe cache)
        │
        ▼
Socket.IO Server (api/realtime/socketServer.js)
        │  (session auth + Discord guild access check + per-socket rate limit)
        ▼
guild:{guildId} / user:{userId} Rooms
        │
        ▼
React Dashboard (useRealtimeGuild -> TanStack Query cache invalidation)
```

## Security Controls
- Session authentication middleware (`socketAuth.js`) verifies `req.session.passport.user`.
- `join:guild` validates snowflake ID, checks Discord API permissions server-side, verifies bot installation, and leaves the previous guild room on switch.
- Arbitrary client room names are rejected (`roomManager.js`).
- `validateRealtimeEvent()` strips `transcript`, `password`, `token`, and `accessToken` from payloads.
- `GET /api/system/health` is strictly restricted to `BOT_OWNER_ID` / `PLATFORM_OPERATOR_IDS`.
- Note: For multi-instance horizontal scaling, attach a shared Socket.IO Redis adapter.
