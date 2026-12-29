#!/usr/bin/env bash
# ============================================================
# RAVIX — MongoDB Restore Script (Staging / Isolated Recovery)
# Usage: TARGET_MONGODB_URI=... ./scripts/restore/restore-mongo.sh <backup.archive.gz>
# NEVER point TARGET_MONGODB_URI at production during a restore drill!
# ============================================================
set -euo pipefail

ARCHIVE="${1:-}"
if [[ -z "${ARCHIVE}" || ! -f "${ARCHIVE}" ]]; then
  echo "Usage: TARGET_MONGODB_URI=... $0 <path-to-backup.archive.gz>" >&2
  exit 1
fi

if [[ -z "${TARGET_MONGODB_URI:-}" ]]; then
  echo "ERROR: TARGET_MONGODB_URI must be set (never overwrite production unintentionally)." >&2
  exit 1
fi

echo "Verifying archive integrity..."
gzip -t "${ARCHIVE}"

echo "Restoring ${ARCHIVE} to TARGET_MONGODB_URI..."
mongorestore --uri="${TARGET_MONGODB_URI}" --archive="${ARCHIVE}" --gzip

echo "Restore completed successfully."
