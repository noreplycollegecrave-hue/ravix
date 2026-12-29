# RAVIX Arena — Competitive Gaming Ecosystem (Phase 8)

> *Compete. Build Teams. Become Legends.*

## Pure Competitive Engines (`bot/games/competitive/`)
- `ratingEngine.js` — Elo calculation (`calculateEloUpdate`), floor protection (`100`), 7 tiers (`Bronze`, `Silver`, `Gold`, `Platinum`, `Diamond`, `Master`, `Champion`).
- `bracketEngine.js` — Single-elimination bracket generation with automatic BYEs + round-robin schedule generator + duplicate-participant rejection.
- `matchmakingEngine.js` — Expanding rating-window pairing (`findBestMatch`), prevents self-matching and duplicate queue entries.
- `tradeEngine.js` — Two-party acceptance, ownership validation, positive whole-number quantities, and expiry checks.

## Discord Commands (`bot/commands/arena/`)
- `/tournament create|list|join|start`
- `/ranked profile|leaderboard`
- `/clan create|info|leave|leaderboard`
- `/battlepass view|claim` (free track only; premium disabled until compliant payment integration exists)

## Database Models
- Evolved `Tournament.js`
- Added `PlayerRating.js`, `Clan.js`, `Season.js`, `BattlePassProgress.js`, `Trade.js`

## API & Dashboard
- `api/routes/arena.routes.js`: `tournaments`, `rankings`, `clans`, `seasons`, `trades`
- `api/realtime/eventSchemas.js`: added 14 `arena:*` standardized event names
- `dashboard/src/pages/ArenaPage.jsx`: tabbed UI for Tournaments, Ranked, Clans, and Seasons
