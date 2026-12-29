# 🦊 RAVIX — All-in-One Discord Gaming & Server Management Platform

> *Play Together. Level Up Together.*

RAVIX is a full-stack Discord gaming bot with a professional web dashboard. It includes multiplayer games, XP/leveling, a virtual economy, complete moderation tools, automod, ticket system, giveaways, and real-time analytics.

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 20.x |
| MongoDB Atlas | Any M0+ cluster |
| Discord Application | With bot token + OAuth2 |

### 1. Clone & Install

```bash
git clone https://github.com/yourname/ravix.git
cd ravix

# Run the install script (requires npm registry access)
./install.sh
```

Or manually:

```bash
npm install          # bot + API deps
cd dashboard && npm install && cd ..
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in all values:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `DISCORD_TOKEN` | Bot token from Discord Developer Portal |
| `DISCORD_CLIENT_ID` | Application Client ID |
| `DISCORD_CLIENT_SECRET` | OAuth2 Client Secret |
| `DISCORD_CALLBACK_URL` | `http://localhost:3001/auth/discord/callback` (dev) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `SESSION_SECRET` | Random 64-char string for session encryption |
| `DASHBOARD_URL` | `http://localhost:5173` (dev) |
| `BOT_OWNER_ID` | Your Discord User ID |

### 3. Set Up Discord Application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Create a new application
3. Under **Bot**: create a bot, copy the token
4. Under **OAuth2 → Redirects**: add `http://localhost:3001/auth/discord/callback`
5. Enable **Privileged Intents**: Server Members, Message Content
6. Invite the bot with: `applications.commands` + `bot` scope + `Administrator` permission

### 4. Deploy Slash Commands

```bash
# Development — guild-specific (instant, set DISCORD_GUILD_ID in .env):
npm run deploy:commands

# Production — global (takes up to 1 hour to propagate):
npm run deploy:commands:global
```

### 5. Run Tests (Vitest)

```bash
npm test              # run all unit & integration tests
npm run test:unit     # run unit tests only
npm run test:watch    # watch mode
```

### 6. Start Everything

**Development (3 terminals):**

```bash
# Terminal 1 — Bot
npm run dev:bot

# Terminal 2 — API
npm run dev:api

# Terminal 3 — Dashboard
cd dashboard && npm run dev
```

Dashboard: **http://localhost:5173**

**Production (PM2):**

```bash
npm run build           # builds dashboard
npm run start:all       # starts bot + API via PM2
```

---

## 📁 Project Structure

```
ravix/
├── bot/                    # Discord bot (Discord.js v14)
│   ├── commands/           # Slash commands by category
│   │   ├── gaming/         # coinflip, dice, rps, tictactoe, profile, leaderboard
│   │   ├── moderation/     # ban, kick, warn, timeout, clear, warnings
│   │   ├── economy/        # balance, daily, work, transfer
│   │   ├── utility/        # help, ping, serverinfo, userinfo
│   │   └── community/      # giveaway, poll
│   ├── events/             # ready, interactionCreate, guildCreate, messageCreate, etc.
│   ├── services/           # Business logic (player, economy, ticket, giveaway, automod)
│   └── utils/              # logger, embeds, permissions, caseId, commandLoader
│
├── api/                    # Express REST API + Socket.IO
│   ├── routes/             # auth, guilds, gaming, moderation, economy, tickets, giveaways
│   ├── middleware/         # passport (OAuth2), auth (session+guild check), validate
│   └── sockets/            # Real-time event emitters
│
├── dashboard/              # React + Vite + Tailwind dashboard
│   └── src/
│       ├── pages/          # Login, ServerSelect, Overview, Gaming, Economy, etc.
│       ├── components/     # UI, layout, charts
│       ├── hooks/          # useAuth, useGuild, useToast
│       └── services/       # axios API client
│
├── database/
│   └── models/             # 15 Mongoose models with indexes
│
└── shared/
    ├── constants/          # Brand colors, XP config, economy limits
    └── validators/         # Joi schemas for all API inputs
```

---

## 🎮 Bot Features

### Gaming
| Command | Description |
|---------|-------------|
| `/rps [opponent]` | Rock Paper Scissors vs bot or player |
| `/tictactoe @player` | Multiplayer TicTacToe with interactive buttons |
| `/coinflip <heads/tails> [bet]` | Coin flip with optional coin bet |
| `/dice [opponent] [sides]` | Dice roll (d6/d8/d12/d20/d100) |
| `/profile [user]` | View player profile with XP, level, stats |
| `/leaderboard [type]` | Server leaderboard (XP, wins) |

### Economy
| Command | Description |
|---------|-------------|
| `/balance [user]` | View wallet balance |
| `/daily` | Claim daily reward (20h cooldown) |
| `/weekly` | Claim weekly reward (164h cooldown) |
| `/work` | Earn coins by working (4h cooldown) |
| `/transfer @user amount` | Send coins to another player |

### Moderation
| Command | Permission |
|---------|------------|
| `/ban @user [reason] [delete_days]` | Ban Members |
| `/kick @user [reason]` | Kick Members |
| `/timeout @user duration [reason]` | Moderate Members |
| `/warn @user reason` | Moderate Members |
| `/warnings list/remove/clear` | Moderate Members |
| `/clear amount [user]` | Manage Messages |

### Community
| Command | Description |
|---------|-------------|
| `/giveaway start` | Start a giveaway with prize/duration/winners |
| `/giveaway end` | End a giveaway early |
| `/giveaway reroll` | Reroll winners |
| `/poll question option1 option2...` | Interactive poll with live vote counts |

---

## 🌐 Dashboard Pages

| Page | URL |
|------|-----|
| Login | `/login` |
| Server Select | `/servers` |
| Overview | `/dashboard/:guildId` |
| Gaming Center | `/dashboard/:guildId/gaming` |
| Player Management | `/dashboard/:guildId/players` |
| Leaderboards | `/dashboard/:guildId/leaderboard` |
| Economy | `/dashboard/:guildId/economy` |
| Moderation | `/dashboard/:guildId/moderation` |
| Auto Moderation | `/dashboard/:guildId/automod` |
| Tickets | `/dashboard/:guildId/tickets` |
| Giveaways | `/dashboard/:guildId/giveaways` |
| Server Logs | `/dashboard/:guildId/logs` |
| Bot Settings | `/dashboard/:guildId/settings` |

---

## 🔒 Security

- **Discord OAuth2** with CSRF state token validation
- **HTTP-only session cookies** (never exposes tokens to JS)
- **Server-side permission checks** — guild access and ManageGuild permission verified against Discord API on every protected route, never trusting client input
- **Rate limiting** — 100 req/15min on API, 20 req/15min on auth
- **Atomic economy operations** — MongoDB sessions prevent double-spend
- **Role hierarchy validation** — bot and moderator checks before every mod action
- **Input validation** — Joi schemas on all PATCH/POST API endpoints
- **Helmet** — HTTP security headers
- **No secrets in code** — all credentials in environment variables

---

## 🗄️ Database Models

| Model | Purpose |
|-------|---------|
| `User` | Discord users authenticated via OAuth2 |
| `Guild` | Guilds the bot is in, aggregate stats |
| `GuildSettings` | Per-guild configuration (all features) |
| `Player` | XP, levels, game stats, achievements per member |
| `Economy` | Coin balances, cooldowns, inventory |
| `Transaction` | Immutable economy transaction ledger (90d TTL) |
| `GameSession` | Active multiplayer game state |
| `GameHistory` | Completed game records (180d TTL) |
| `Warning` | Moderation warnings with expiry |
| `ModerationAction` | Full mod action audit log |
| `Ticket` | Support tickets with transcript |
| `Giveaway` | Giveaway state and participants |
| `Poll` | Interactive server polls |
| `Suggestion` | User suggestions |
| `CustomCommand` | Per-guild custom text/embed commands |
| `ActivityLog` | Server activity feed (90d TTL) |
| `Achievement` | Achievement definitions |
| `Tournament` | Tournament brackets and state |

---

## 🚢 Production Deployment

### Nginx Config

```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;

    # Dashboard
    location / {
        root /path/to/ravix/dashboard/dist;
        try_files $uri $uri/ /index.html;
    }

    # API + Auth
    location ~ ^/(api|auth|health)/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Socket.IO
    location /socket.io/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### PM2 Commands

```bash
npm run start:all          # Start all services
pm2 status                 # Check process status
pm2 logs ravix-bot         # Bot logs
pm2 logs ravix-api         # API logs
pm2 restart all            # Restart everything
```

---

## 🛠️ Troubleshooting

**Bot not responding to commands:**
1. Check `npm run deploy:commands` was run
2. Verify `DISCORD_TOKEN` in `.env`
3. Confirm bot has `applications.commands` scope

**OAuth login fails:**
1. Verify `DISCORD_CALLBACK_URL` matches the redirect URI in Discord Developer Portal exactly
2. Check `DISCORD_CLIENT_SECRET` is correct

**MongoDB connection fails:**
1. Whitelist your IP in MongoDB Atlas Network Access
2. Verify `MONGODB_URI` format: `mongodb+srv://user:pass@cluster.mongodb.net/ravix`

**Dashboard shows "Bot not in server":**
The bot must be invited to the server before the dashboard shows it.

---

## 📄 License

MIT © RAVIX Project

---

*🦊 RAVIX — Your Server. Your Games. Your World.*
