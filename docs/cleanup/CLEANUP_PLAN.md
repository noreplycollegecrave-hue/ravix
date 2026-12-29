# RAVIX — Safe Cleanup Plan (Stage B Pending Approval)

**Audit Date:** 2026-12-29

## Already Completed (Earlier Cleanup Pass)
7 unreferenced legacy files (`api/routes/auth.js`, `api/middleware/passport.js`, `api/middleware/validate.js`, `api/sockets/index.js`, `bot/deploy-commands.js`, `bot/utils/commandLoader.js`, `bot/services/database.js`) and 5 empty directories (`api/sockets`, `api/controllers`, `api/services`, `database/migrations`, `.kiro`) were already removed and verified (`20/20` Vitest files, `110/110` tests passing).

## Proposed Next Actions (Require User Approval)
1. **Low-Risk Dependency Uninstall (Root `package.json`):**
   - `npm uninstall winston jest bcryptjs cron`
   - Expected benefit: smaller `node_modules/` and cleaner lockfile without touching runtime features.
2. **Medium-Risk Dependency Review:**
   - Verify whether `@discordjs/rest` and `discord-api-types` are needed directly; if not, `npm uninstall @discordjs/rest discord-api-types`.
3. **Regenerable Caches (Optional):**
   - `node_modules/.vite` (8.0 KB) and `dashboard/dist` (1.5 MB — rebuildable anytime with `cd dashboard && npm run build`).
4. **Do NOT Remove:**
   - `.git/`, `.env`, `package-lock.json`, `dashboard/package-lock.json`, `dashboard/public/ravix-*.jpg`, `joi`, `node_modules/`.
