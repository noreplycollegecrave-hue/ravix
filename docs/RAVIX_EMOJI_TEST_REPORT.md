# RAVIX — Phase 12 Emoji Test Report

**Date:** 2026-12-30
**Runner:** Vitest v5.1.2

## `tests/unit/phase12Emoji.test.js` (5 tests)
- All 12 real GIF assets in `assets/emojis/` exist, are animated, and pass Discord 256 KB / format validation.
- Rejects path traversal (`../../.env`), invalid extensions (`package.json`), and invalid emoji names.
- Formats static (`<:name:id>`) & animated (`<a:name:id>`) emojis and returns Unicode fallbacks safely.
- Blocks uploads on missing bot `ManageExpressions` permission or full animated emoji slot capacity.
- Succeeds on mocked `guild.emojis.create()` returning actual ID and verifies unique index `{ guildId, name }` on `GuildEmoji`.
