#!/usr/bin/env bash
# ============================================================
# RAVIX — Google Cloud VM (Ubuntu/Debian) One-Command Setup
# Runs RAVIX Discord Bot + Express API/Socket.IO via PM2
# ============================================================
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$APP_DIR"

echo "==> [1/5] Checking Node.js 20+..."
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
echo "Node: $(node -v) | npm: $(npm -v)"

echo "==> [2/5] Installing PM2 globally..."
if ! command -v pm2 >/dev/null 2>&1; then
  sudo npm install -g pm2
fi

echo "==> [3/5] Installing production backend dependencies (skipping dashboard)..."
npm ci --omit=dev

echo "==> [4/5] Verifying .env exists..."
if [ ! -f "$APP_DIR/.env" ]; then
  echo "ERROR: .env not found at $APP_DIR/.env"
  echo "Copy deploy/gcp-vm/.env.gcp.example to .env and fill in your credentials, then re-run this script."
  exit 1
fi

echo "==> [5/5] Starting RAVIX Bot + API with PM2..."
pm2 start ecosystem.config.cjs --env production
pm2 save
sudo env PATH="$PATH:$(command -v node | xargs dirname)" pm2 startup systemd -u "$USER" --hp "$HOME" || true

echo ""
echo "DONE! Check status with:"
echo "  pm2 status"
echo "  curl http://127.0.0.1:3001/health"
echo "  pm2 logs"
