# RAVIX — Phase 1 Test Report

**Date:** 2026-12-29
**Runner:** Vitest v5.1.2
**Node.js:** v26.5.0
**Command:** `npm test` (`vitest run`)

## Summary

| Metric | Value |
|--------|-------|
| Test Files | 9 passed (9) |
| Total Tests | 51 passed (51) |
| Failed | 0 |
| Skipped | 0 |
| Duration | 978 ms |

## Test Coverage by Area

| Test File | Tests | Scope |
|-----------|-------|-------|
| `tests/unit/commandLoader.test.js` | 4 | Nested folder discovery, invalid command rejection, duplicate detection, metadata validation |
| `tests/unit/eventLoader.test.js` | 2 | `on`/`once` registration, duplicate event prevention |
| `tests/unit/permissions.test.js` | 5 | Authorized user, unauthorized user, missing bot perms, guild-only DM check, owner-only check |
| `tests/unit/cooldowns.test.js` | 4 | Initial allow, repeat block, expiry reset, independent users, cleanup |
| `tests/unit/commands.test.js` | 5 | `/ping`, `/help`, `/botinfo`, `/serverinfo`, `/userinfo` execution & embed output |
| `tests/unit/errorHandling.test.js` | 4 | Discord API error mapping, double-reply prevention, deferred reply handling, secondary error safety |
| `tests/unit/environment.test.js` | 2 | Valid Zod env config, invalid/missing rejection without secret leakage |
| `tests/unit/gameLogic.test.js` | 20 | Existing XP/level, RPS, giveaway winner, and TicTacToe logic tests |
| `tests/integration/database.test.js` | 5 | Unique `guildId` index definitions, required schema validation, Phase 1 defaults, `$setOnInsert` upsert preservation, soft deactivation (`isActive: false`) |

## Limitations & Not Executed Against Live Services

- Live MongoDB Atlas read/write integration tests were **not** executed because no `MONGODB_URI` is configured in this workspace. `tests/integration/database.test.js` validates Mongoose schemas, indexes, and mocked upsert/deactivation calls.
- Live Discord gateway login and slash-command REST deployment were **not** executed because no `DISCORD_TOKEN` / `DISCORD_CLIENT_ID` credentials are configured in this workspace.
