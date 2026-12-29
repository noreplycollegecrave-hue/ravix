# RAVIX — Prefix System Test Report

**Date:** 2026-12-29
**Runner:** Vitest v5.1.2
**Command:** `npm test` (`vitest run`)

## Results

| Metric | Value |
|--------|-------|
| Test Files | 14 passed (14) |
| Total Tests | 74 passed (74) |
| Failed | 0 |
| Skipped | 0 |
| Duration | 730 ms |

## `tests/unit/prefixSystem.test.js` (6 tests)
- Validates allowed prefixes and rejects empty, whitespace, >5 chars, mentions, leading `/`, control chars, and backticks.
- Enforces owner or `Administrator` only (rejects `ManageGuild`-only and normal users).
- Isolates prefixes per guild, verifies cache hit avoids redundant DB read, and verifies invalidation on `setGuildPrefix` / `resetGuildPrefix`.
- Falls back safely to default `!` on DB error.
- Parses prefix commands accurately and ignores bots, webhooks, and DMs while executing through the shared command adapter.
- Tests `/prefix view`, `/prefix set` unauthorized (`ManageGuild`-only), and `/prefix set` authorized (`Administrator`).
