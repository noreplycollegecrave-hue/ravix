# RAVIX — Bot Core Architecture (Phase 1)

> *Play Together. Level Up Together.*

## Overview

RAVIX Phase 1 establishes a modular, single-instance Discord.js v14 bot core designed to host gaming, economy, moderation, and community modules without tight coupling.

```
bot/index.js
  ├─ validateEnv()                 (shared/validators/environment.js — Zod)
  ├─ connectDatabase()             (database/connect.js — Mongoose)
  ├─ createClient()                (bot/core/client.js — Singleton Client)
  ├─ cooldownManager.startAutoCleanup() (bot/handlers/cooldownHandler.js)
  ├─ loadCommands()                (bot/core/commandLoader.js)
  ├─ loadEvents()                  (bot/core/eventLoader.js)
  ├─ registerShutdownHandlers()    (bot/core/shutdown.js)
  └─ loginClient()                 (bot/core/client.js)
```

## Module Responsibilities

| Module | Path | Responsibility |
|--------|------|----------------|
| Entrypoint | `bot/index.js` | Bootstraps env validation, DB, client, loaders, optional `/health` HTTP endpoint, shutdown hooks, and login. |
| Singleton Client | `bot/core/client.js` | Creates one Discord `Client` with least-privilege intents, tracks shard/gateway lifecycle, guards duplicate login, exposes `getBotStatus()`. |
| Command Loader | `bot/core/commandLoader.js` | Recursively discovers commands, validates shape/name/metadata, detects duplicates, rejects invalid modules safely, supports `reloadCommand()`. |
| Event Loader | `bot/core/eventLoader.js` | Dynamically registers `on` / `once` listeners, prevents duplicate registration, wraps handlers in structured error catching. |
| Interaction Router | `bot/core/interactionHandler.js` | Routes slash commands, buttons, select menus, and modals; enforces permissions and cooldowns; maps Discord API errors safely. |
| Shutdown Handler | `bot/core/shutdown.js` | Idempotent graceful shutdown for `SIGINT`, `SIGTERM`, `uncaughtException`, and `unhandledRejection`. |
| Cooldown Manager | `bot/handlers/cooldownHandler.js` | Bounded in-memory per-user / per-command / optional per-guild cooldown tracker with periodic cleanup. |
| Permission Middleware | `bot/handlers/permissionHandler.js` | Server-side check for `guildOnly`, `ownerOnly`, user permissions, and bot permissions using Discord interaction data only. |
| Structured Logger | `bot/utils/logger.js` | Pino logger with secret redaction (`token`, `MONGODB_URI`, `SESSION_SECRET`, `password`, `authorization`). |
| Embed System | `bot/utils/embeds.js` | Standardized RAVIX embeds using Phase 1 brand palette (`#22D3EE`, `#8B5CF6`, `#F472B6`, `#EF4444`). |
| Response Helpers | `bot/utils/response.js` | `safeReply`, `safeDefer`, `sendSuccess`, `sendError`, `sendInfo`, `sendWarning` preventing double replies. |
| Database Manager | `database/connect.js` | Mongoose connection singleton with connection state reporting and reconnect logging. |

## Gateway Intents (Least Privilege)

By default, RAVIX enables only:
- `GatewayIntentBits.Guilds`

Optional flags (disabled by default):
- `ENABLE_GUILD_MEMBERS_INTENT=true` — adds `GatewayIntentBits.GuildMembers`
- `ENABLE_GUILD_MESSAGES_INTENT=true` — adds `GatewayIntentBits.GuildMessages`

`MessageContent` is **not** enabled by the Phase 1 core.

## Scaling Note: Cooldown Persistence

Phase 1 stores cooldown records in a bounded in-memory `Map` (`maxEntries: 10_000`) with automatic expired-entry cleanup every 60 seconds. When scaling RAVIX across multiple bot instances or shards, replace the backing store inside `bot/handlers/cooldownHandler.js` with distributed persistence (e.g., Redis).

## Database Models (Phase 1 Core)

### `Guild` (`database/models/Guild.js`)
- `guildId` (unique, indexed)
- `guildName`, `name`, `ownerId`, `icon`, `memberCount`
- `isActive`, `joinedAt`, `botJoinedAt`, `lastSeenAt`
- `stats` (aggregate counters reserved for future modules)

### `GuildSettings` (`database/models/GuildSettings.js`)
- `guildId` (unique, indexed)
- `prefix` (reserved for compatibility; slash commands remain primary)
- `language`, `timezone`
- `welcomeEnabled`, `loggingEnabled`, `gamingEnabled`, `economyEnabled`, `moderationEnabled`
- Extended sub-documents (`features`, `gaming`, `economy`, `moderation`, `automod`, `tickets`, `joinToCreate`) preserved for existing/future modules.

All registration uses `$setOnInsert` on `GuildSettings` so existing server configuration is never overwritten. On `guildDelete`, `isActive` is set to `false` and `lastSeenAt` is updated without deleting stored data.
