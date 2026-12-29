# RAVIX — Moderation, AutoMod, Anti-Raid & Community (Phase 3)

## Moderation Commands
- `/ban`, `/unban`, `/kick`, `/timeout`, `/untimeout`, `/warn`, `/warnings`, `/clear`, `/purge`, `/lock`, `/unlock`, `/slowmode`
- Warning service (`bot/services/moderation/warningService.js`): persistent `Warning` + `ModerationAction` records, configurable escalation policy (`3` warnings → 10m timeout, `5` → 1h timeout, `7` → moderator review).

## AutoMod & Anti-Raid
- `/automod enable|disable|status` — Master toggle and status backed by `AutomodConfig`.
- `/filters word|caps|links` — Manage blocked words, caps filter, and link/invite filter.
- `/lockdown start|end|status` — Temporary channel lockdown preserving original `@everyone` `SendMessages` overwrites.
- Anti-raid service (`bot/services/moderation/antiRaidService.js`) tracks bounded join bursts & young account age without permanently banning users automatically.

## Community, Voice & Logging
- `/welcome setup|test|disable` & `/goodbye setup|test|disable` — Variables `{user}`, `{username}`, `{server}`, `{memberCount}`, `{userId}` with safe `allowedMentions`.
- `/role panel|autorole` — Blocks Administrator roles and roles above the bot's highest role.
- `/event create|list|cancel` — UTC-stored `ServerEvent` with persistent `event_reminder` job (15m prior, deduplicated).
- `/serverlog setup|status|disable` — Privacy-aware audit logging via `auditLogService.js` + `channelCreate`, `channelDelete`, `roleCreate`, `roleDelete` events.
- `/voiceconfig setup|disable` & `/voiceinfo` — Join-to-create temporary voice rooms with automatic empty-room cleanup via `voiceStateUpdate`.

## Persistent Background Jobs (`ScheduledJob`)
`bot/services/jobs/schedulerService.js` persists jobs (`giveaway_end`, `event_reminder`, `lockdown_expire`, `voice_cleanup`, `ticket_cleanup`, `announcement`) in MongoDB, claims due jobs atomically (`status: 'processing'`), retries failures with backoff, and recovers across bot restarts.
