# RAVIX — Backup & Disaster Recovery Plan

## Automated Backups
- **Script:** `scripts/backup/backup-mongo.sh` (uses `mongodump --archive --gzip`, verifies integrity via `gzip -t`, applies `chmod 600`, prunes archives older than `RETENTION_DAYS=14`).
- **Restore Script:** `scripts/restore/restore-mongo.sh` (verifies `gzip -t` before restoring to `TARGET_MONGODB_URI`; never target production during drills).
- **Recommended Cron (daily 03:00 UTC):**
  ```cron
  0 3 * * * MONGODB_URI=... BACKUP_DIR=/var/backups/ravix /var/www/ravix/scripts/backup/backup-mongo.sh >> /var/log/ravix-backup.log 2>&1
  ```

## Recovery Targets (Configurable)
- **RPO:** 24 hours (daily automated backups; reduce with Atlas Point-in-Time Restore).
- **RTO:** 30 minutes (provision VPS, restore env/PM2, verify `/api/ready`).

## Scenarios
- **Bot token compromise:** Reset token in Discord Developer Portal → update `.env` → `pm2 restart ravix-bot`.
- **Database credential compromise:** Rotate password in MongoDB Atlas → update `MONGODB_URI` → `pm2 reload all`.
- **API / Bot outage:** Check `pm2 logs`, inspect `/api/health` and `/api/ready`, restart or roll back release.
