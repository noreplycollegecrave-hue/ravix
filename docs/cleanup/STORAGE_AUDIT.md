# RAVIX — Storage Audit Report (Stage A: Read-Only)

**Audit Date:** 2026-12-29
**Mode:** Read-only (zero files deleted in this stage)

## Summary Metrics
- **Total Project Size:** `341M`
- **Dependencies (`node_modules` + `dashboard/node_modules`):** `333M` (`97.7%` of total disk usage)
- **Source / Assets / Docs / Tests (excl. `node_modules`, `.git`, `dist`):** `403` files across `87` directories (~`2.5M`)
- **Exact SHA-256 Duplicate Groups:** `0`
- **Log Files (`*.log`) / Backups (`*.bak`) / Temp Files (`*.tmp`):** `0`

## Directory & File Breakdown

| Directory/File | Size | Category | Status | Recommended Action |
|---|---:|---|---|---|
| `node_modules/` | 206M | GENERATED | PROTECTED | Keep for active runtime; only prune after approved `package.json` cleanup |
| `dashboard/node_modules/` | 127M | GENERATED | PROTECTED | Keep for dashboard build/dev |
| `.git/` | 3.3M | REQUIRED | PROTECTED | Never modify or delete |
| `dashboard/dist/` | 1.5M | GENERATED | SAFE TO REMOVE | Regenerable via `cd dashboard && npm run build` |
| `bot/` | 700K | ACTIVE DEVELOPMENT | REQUIRED | Preserve |
| `dashboard/public/` | 624K | REQUIRED | PROTECTED | Active branding assets (`ravix-logo.jpg` 510 KB, `ravix-banner.jpg` 126 KB) |
| `docs/` | 316K | ACTIVE DEVELOPMENT | REQUIRED | Preserve architecture, checklist & audit docs |
| `package-lock.json` | 288K | REQUIRED | PROTECTED | Preserve npm lockfile integrity |
| `dashboard/src/` | 244K | ACTIVE DEVELOPMENT | REQUIRED | Preserve |
| `database/` | 208K | ACTIVE DEVELOPMENT | REQUIRED | Preserve all 50 Mongoose models |
| `api/` | 208K | ACTIVE DEVELOPMENT | REQUIRED | Preserve |
| `dashboard/package-lock.json` | 124K | REQUIRED | PROTECTED | Preserve npm lockfile integrity |
| `tests/` | 116K | ACTIVE DEVELOPMENT | REQUIRED | Preserve all 20 Vitest test files |
| `shared/` | 24K | ACTIVE DEVELOPMENT | REQUIRED | Preserve |
| `scripts/` | 16K | ACTIVE DEVELOPMENT | REQUIRED | Preserve deploy/backup/restore/health scripts |
| `node_modules/.vite/` | 8.0K | TEMPORARY | SAFE TO REMOVE | Tiny Vite test/build cache; auto-regenerated |
| `.env` | 4.0K | REQUIRED | PROTECTED | Never delete, print, or commit |

## Unused Root `package.json` Dependencies (0 Static Imports Found)
| Package | Section | Note | Risk |
|---|---|---|---|
| `winston` | `dependencies` | Replaced by `pino` | LOW |
| `jest` | `devDependencies` | Replaced by `vitest` | LOW |
| `bcryptjs` | `dependencies` | Unused (Discord OAuth2 auth used) | LOW |
| `cron` | `dependencies` | Unused (`ScheduledJob` + `setInterval` used) | LOW |
| `@discordjs/rest` | `dependencies` | Check if needed for standalone deploy scripts (bundled by `discord.js`) | MEDIUM |
| `discord-api-types` | `dependencies` | Bundled by `discord.js` | MEDIUM |
| `joi` | `dependencies` | **KEEP** — actively imported by `shared/validators/index.js` | PROTECTED |
