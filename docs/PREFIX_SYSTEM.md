# RAVIX — Dynamic Per-Server Prefix System

Each Discord server has an independent command prefix persisted in the existing `GuildSettings.prefix` field (default: `!`).

## Commands

| Command | Who Can Use | Description |
|---------|-------------|-------------|
| `/prefix` or `/prefix view` | Everyone | Displays the current prefix and usage examples (`!help`, `!ping`, `!profile`). |
| `/prefix set <prefix>` | Server Owner or Administrator | Updates the server's prefix after strict validation and records an audit event. |
| `/prefix reset` | Server Owner or Administrator | Restores the default prefix (`!`). |

## Validation Rules
- Cannot be empty or contain whitespace.
- Maximum length: **5 characters**.
- Cannot start with `/` (conflicts with slash commands).
- Rejects mentions (`<@...>`, `<#...>`, `@everyone`, `@here`), control/zero-width characters, backticks, and backslashes.

## Authorization
Runtime checks in `canManagePrefix()` strictly allow only:
- The actual Discord server owner (`guild.ownerId === user.id`)
- Members with `PermissionsBitField.Flags.Administrator`

`ManageGuild` alone is **not** sufficient.

## Cache & Scaling
`bot/services/prefixService.js` maintains a bounded in-memory TTL cache keyed by `guildId` (`5 min` TTL, `5,000` max entries). Every update or reset invalidates and refreshes the guild's entry immediately. On database read failure, it falls back safely to `!`. For multi-process/sharded deployments, add distributed cache invalidation (e.g., Redis pub/sub).
