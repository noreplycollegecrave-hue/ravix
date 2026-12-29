#!/usr/bin/env bash
# ============================================================
# RAVIX — Post-Deployment Health Smoke Check
# ============================================================
set -euo pipefail

API_URL="${1:-http://127.0.0.1:3001}"

echo "Checking ${API_URL}/api/health ..."
curl -fsS "${API_URL}/api/health" | grep -q '"status":"ok"'
echo "Health OK"

echo "Checking ${API_URL}/api/ready ..."
curl -fsS "${API_URL}/api/ready" | grep -q '"ready":true'
echo "Readiness OK"
