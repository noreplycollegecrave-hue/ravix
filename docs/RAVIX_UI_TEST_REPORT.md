# RAVIX — Phase 11 UI Test Report

**Date:** 2026-12-30
**Runner:** Vitest v5.1.2

## `tests/unit/phase11Ui.test.js` (8 tests)
- Color palette, tagline, creator ID (`1193141979375210546`), and Owner's Server invite verified.
- Hard Discord embed limits (title 256, field name 256, field value 1024) verified.
- Custom ID format (`ravix:<scope>:<action>:<targetId>`), malformed ID rejection, and 100-char limit verified.
- Typed button styles (`Primary`, `Secondary`, `Success`, `Danger`, `Link`) verified.
- Select menus (`stringSelect` capped at 25 options, `userSelect`, `roleSelect`, `channelSelect`) verified.
- Modals capped at 5 rows and 45-char titles verified.
- Pagination boundary disabling (`First`/`Prev`/`Next`/`Last`) and confirmation row verified.
- Interaction security guards (ownership, permission, expiration) verified.
