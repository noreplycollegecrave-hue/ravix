# RAVIX — Production Deployment Guide (PM2 + Nginx + HTTPS)

**Selected Strategy:** **PM2** (matches existing `ecosystem.config.cjs` — no competing Docker supervisor added).

## Architecture
`Internet → Nginx (HTTPS + WebSocket Upgrade) → dashboard/dist | api/server.js (:3001) | bot/index.js → MongoDB Atlas`

## Steps on Ubuntu LTS VPS (Non-Root User)
1. Install Node.js 22 LTS, Nginx, Certbot, and PM2 (`npm i -g pm2`).
2. Clone repository into `/var/www/ravix` and install deps:
   ```bash
   npm ci --omit=dev
   cd dashboard && npm ci && npm run build && cd ..
   ```
3. Configure `/var/www/ravix/.env` (never commit!).
4. Copy `deploy/nginx/ravix.conf` to `/etc/nginx/sites-available/ravix`, replace `<DOMAIN>`, run `certbot --nginx -d <DOMAIN>`, and reload Nginx.
5. Start services with PM2:
   ```bash
   pm2 start ecosystem.config.cjs --env production
   pm2 save
   pm2 startup
   ```
6. Run smoke check:
   ```bash
   ./scripts/health/check-health.sh https://<DOMAIN>
   ```

## Rollback
1. `git checkout <previous-tag>`
2. Rebuild dashboard if changed (`cd dashboard && npm run build`).
3. `pm2 reload ecosystem.config.cjs --env production`
4. Verify `./scripts/health/check-health.sh`. Never roll back MongoDB blindly.
