# RAVIX AI — Architecture & Safety (Phase 9)

> *Your Smartest Gaming Companion.*

## Provider-Independent Design
- `bot/ai/providers/aiProvider.js` — `AIProvider` base adapter with circuit breaker (`maxFailures: 5`, `cooldownMs: 30s`) and `DisabledAIProvider` safe fallback.
- `bot/ai/providers/providerFactory.js` — returns `DisabledAIProvider` when `AI_PROVIDER` or `AI_API_KEY` is unset so RAVIX core features never depend on AI.

## Safety & Guardrails
- `bot/ai/safety/promptInjectionProtection.js` — injection pattern checks, secret redaction, and `<untrusted_knowledge_data>` delimiter wrapping.
- `bot/ai/safety/aiGuardrails.js` — tool allowlist (`guild_info`, `faq_search`, `player_stats`, `leaderboard`, `ticket_info`, `server_analytics`) and advisory-only moderation rules (severe actions like `ban`/`kick` always escalate to `human_review`).

## Commands, API & Dashboard
- Discord: `/ai ask|reset|help|settings`
- API (`api/routes/ai.routes.js`): `GET/PATCH /api/guilds/:guildId/ai/config`, `GET/POST/DELETE /api/guilds/:guildId/ai/knowledge`, `GET /api/guilds/:guildId/ai/usage` (never exposes API keys).
- Dashboard: `dashboard/src/pages/AIPage.jsx` (`/ai`).
