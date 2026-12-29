#!/usr/bin/env bash
# ============================================================
# RAVIX — Automated MongoDB Backup Script
# Requires: mongodump, MONGODB_URI (from env), BACKUP_DIR
# ============================================================
set -euo pipefail

if [[ -z "${MONGODB_URI:-}" ]]; then
  echo "ERROR: MONGODB_URI must be set in environment." >&2
  exit 1
fi

BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT_FILE="${BACKUP_DIR}/ravix-${TIMESTAMP}.archive.gz"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "Starting MongoDB backup -> ${OUT_FILE}"
mongodump --uri="${MONGODB_URI}" --archive="${OUT_FILE}" --gzip

# Verify archive integrity (list contents without extracting)
gzip -t "${OUT_FILE}"
chmod 600 "${OUT_FILE}"

# Prune backups older than retention policy
find "${BACKUP_DIR}" -name "ravix-*.archive.gz" -type f -mtime +"${RETENTION_DAYS}" -delete

echo "Backup completed and verified: ${OUT_FILE}"
