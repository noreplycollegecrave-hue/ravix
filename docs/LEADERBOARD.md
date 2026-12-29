# RAVIX — Leaderboard System

Command: `/leaderboard [type] [scope] [page]`

- **Metrics (`type`):** `xp`, `level`, `wins`, `coins`, `games`
- **Scopes (`scope`):** `server` (guild-isolated), `global`
- **Pagination:** 10 entries per page (max 25 per service query)
- **Privacy:** Excludes `profileVisibility: 'private'` records from player leaderboards and uses field projections.
- **Indexes:** Compound indexes on `Player` (`{ guildId, totalXp }`, `{ guildId, level, totalXp }`, `{ guildId, gamesWon }`, `{ guildId, gamesPlayed }`, `{ totalXp }`) and `Economy` (`{ guildId, balance }`, `{ balance }`).
