#!/usr/bin/env bash
# ============================================================
# RAVIX - Automated Installation Script
# Run this once you have internet access to npm registries
# ============================================================

set -e

echo ""
echo "🦊  RAVIX Installation"
echo "================================"
echo ""

# Check Node version
NODE_VERSION=$(node -v 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 20 ]; then
  echo "❌ Node.js 20+ is required. Current: $(node -v 2>/dev/null || echo 'not found')"
  exit 1
fi
echo "✅ Node.js $(node -v)"

# Check .env file
if [ ! -f ".env" ]; then
  echo ""
  echo "⚠️  No .env file found. Creating from .env.example..."
  cp .env.example .env
  echo "   Please edit .env and add your credentials before starting."
  echo ""
fi

# Install root dependencies (bot + API)
echo "📦 Installing bot & API dependencies..."
npm install

echo ""
echo "📦 Installing dashboard dependencies..."
cd dashboard
npm install
cd ..

# Create logs directory
mkdir -p logs

echo ""
echo "================================"
echo "✅ RAVIX installed successfully!"
echo ""
echo "Next steps:"
echo ""
echo "  1. Edit .env with your credentials:"
echo "     - DISCORD_TOKEN"
echo "     - DISCORD_CLIENT_ID"
echo "     - DISCORD_CLIENT_SECRET"
echo "     - MONGODB_URI"
echo "     - SESSION_SECRET (any long random string)"
echo ""
echo "  2. Deploy slash commands:"
echo "     npm run deploy:commands"
echo ""
echo "  3. Start the bot:"
echo "     npm run dev:bot"
echo ""
echo "  4. Start the API (new terminal):"
echo "     npm run dev:api"
echo ""
echo "  5. Start the dashboard (new terminal):"
echo "     cd dashboard && npm run dev"
echo ""
echo "  6. Open: http://localhost:5173"
echo ""
echo "🦊 Play Together. Level Up Together."
echo ""
