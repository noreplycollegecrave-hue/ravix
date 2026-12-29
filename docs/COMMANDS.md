# RAVIX — Slash Commands Reference

## Phase 1 Core Commands

| Command | Category | Context | Permissions | Cooldown | Description |
|---------|----------|---------|-------------|----------|-------------|
| `/ping` | Utility | Global | None | 5s | Displays WebSocket latency, API response latency, and bot status. |
| `/help [category]` | Utility | Global | None | 5s | Lists available commands and categories with interactive dropdown menu. |
| `/botinfo` | Utility | Global | None | 5s | Displays bot username, ID, version, Discord.js/Node.js versions, uptime, server count, ping, and DB status. |
| `/serverinfo` | Utility | Server only | None | 5s | Displays server name, ID, owner, creation date, member count, channel count, and role count. |
| `/userinfo [user]` | Utility | Global | None | 5s | Displays username, user ID, account creation date, join date (in servers), avatar, and roles. |
| `/reload <command>` | Owner | Global | Bot Owner (`BOT_OWNER_ID`) | 2s | Hot-reloads an already-registered slash command module. |

## Deploying Commands

Separate from bot startup:

```bash
# Development (instant guild deployment using DISCORD_GUILD_ID)
npm run deploy:commands

# Production (global deployment — up to 1 hour propagation)
npm run deploy:commands:global
```

The deployment script (`scripts/deploy-commands.js`) validates environment variables with Zod, validates every command module, and rejects duplicate command names before calling the Discord REST API.

## Existing Extended Module Commands (Preserved)

The repository also retains previously created commands under:
- `bot/commands/gaming/` (`coinflip`, `dice`, `guess`, `leaderboard`, `profile`, `quiz`, `rps`, `tictactoe`)
- `bot/commands/economy/` (`balance`, `daily`, `weekly`, `work`, `transfer`, `shop`, `inventory`, `richest`)
- `bot/commands/moderation/` (`ban`, `unban`, `kick`, `timeout`, `untimeout`, `warn`, `warnings`, `clear`, `lock`, `unlock`, `slowmode`)
- `bot/commands/community/` (`giveaway`, `poll`, `suggest`, `ticket`)
- `bot/commands/utility/setup.js`
