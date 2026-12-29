// ============================================================
// RAVIX — Standardized Socket.IO Event Catalog & Zod Schemas
// ============================================================

import { z } from 'zod';

export const SOCKET_EVENTS = Object.freeze({
  // Gaming
  GAME_STARTED: 'gaming:game_started',
  GAME_UPDATED: 'gaming:game_updated',
  GAME_COMPLETED: 'gaming:game_completed',
  PLAYER_JOINED: 'gaming:player_joined',
  PLAYER_LEFT: 'gaming:player_left',
  XP_UPDATED: 'gaming:xp_updated',
  LEVEL_UP: 'gaming:level_up',
  ACHIEVEMENT_UNLOCKED: 'gaming:achievement_unlocked',

  // Moderation
  MOD_ACTION_CREATED: 'moderation:action_created',
  MOD_WARNING_CREATED: 'moderation:warning_created',
  MOD_MEMBER_BANNED: 'moderation:member_banned',
  MOD_MEMBER_KICKED: 'moderation:member_kicked',
  MOD_MEMBER_TIMED_OUT: 'moderation:member_timed_out',
  MOD_LOCKDOWN_ENABLED: 'moderation:lockdown_enabled',
  MOD_LOCKDOWN_DISABLED: 'moderation:lockdown_disabled',

  // Community
  TICKET_CREATED: 'ticket:created',
  TICKET_UPDATED: 'ticket:updated',
  TICKET_CLAIMED: 'ticket:claimed',
  TICKET_CLOSED: 'ticket:closed',

  GIVEAWAY_CREATED: 'giveaway:created',
  GIVEAWAY_ENTRY_UPDATED: 'giveaway:entry_updated',
  GIVEAWAY_ENDED: 'giveaway:ended',
  GIVEAWAY_WINNERS_SELECTED: 'giveaway:winners_selected',

  POLL_CREATED: 'poll:created',
  POLL_VOTE_UPDATED: 'poll:vote_updated',
  POLL_ENDED: 'poll:ended',

  SUGGESTION_CREATED: 'suggestion:created',
  SUGGESTION_UPDATED: 'suggestion:updated',

  EVENT_CREATED: 'event:created',
  EVENT_UPDATED: 'event:updated',
  EVENT_CANCELLED: 'event:cancelled',

  // Server
  GUILD_MEMBER_JOINED: 'guild:member_joined',
  GUILD_MEMBER_LEFT: 'guild:member_left',
  GUILD_SETTINGS_UPDATED: 'guild:settings_updated',
  GUILD_BOT_STATUS_UPDATED: 'guild:bot_status_updated',

  // Analytics & System
  ANALYTICS_UPDATED: 'analytics:updated',
  ANALYTICS_SNAPSHOT_CREATED: 'analytics:snapshot_created',
  SYSTEM_NOTIFICATION: 'system:notification',
  SYSTEM_HEALTH_UPDATED: 'system:health_updated',
  SYSTEM_MAINTENANCE: 'system:maintenance',

  // Arena (Phase 8)
  ARENA_TOURNAMENT_CREATED: 'arena:tournament_created',
  ARENA_TOURNAMENT_UPDATED: 'arena:tournament_updated',
  ARENA_MATCH_STARTED: 'arena:match_started',
  ARENA_MATCH_COMPLETED: 'arena:match_completed',
  ARENA_MATCH_DISPUTED: 'arena:match_disputed',
  ARENA_RANKING_UPDATED: 'arena:ranking_updated',
  ARENA_CLAN_CREATED: 'arena:clan_created',
  ARENA_CLAN_UPDATED: 'arena:clan_updated',
  ARENA_TEAM_BATTLE_UPDATED: 'arena:team_battle_updated',
  ARENA_SEASON_STARTED: 'arena:season_started',
  ARENA_SEASON_ENDED: 'arena:season_ended',
  ARENA_MISSION_COMPLETED: 'arena:mission_completed',
  ARENA_REWARD_CLAIMED: 'arena:reward_claimed',
  ARENA_TRADE_COMPLETED: 'arena:trade_completed',

  // AI (Phase 9)
  AI_RESPONSE_STARTED: 'ai:response_started',
  AI_RESPONSE_COMPLETED: 'ai:response_completed',
  AI_REQUEST_FAILED: 'ai:request_failed',
  AI_MODERATION_FLAGGED: 'ai:moderation_flagged',
  AI_SUGGESTION_CREATED: 'ai:suggestion_created',
  AI_AUTOMATION_COMPLETED: 'ai:automation_completed',
  AI_AUTOMATION_FAILED: 'ai:automation_failed',
  AI_REPORT_GENERATED: 'ai:report_generated',
  AI_USAGE_UPDATED: 'ai:usage_updated',
});

export const VALID_EVENT_NAMES = new Set(Object.values(SOCKET_EVENTS));

export const eventEnvelopeSchema = z.object({
  eventId: z.string().min(4).max(128),
  eventName: z.string().refine((name) => VALID_EVENT_NAMES.has(name), 'Unknown realtime event name'),
  version: z.number().int().min(1).default(1),
  guildId: z.string().regex(/^\d{17,20}$/, 'Invalid guildId snowflake'),
  timestamp: z.string().datetime(),
  data: z.record(z.unknown()).default({}),
});

export const subscribeGuildSchema = z.object({
  guildId: z.string().regex(/^\d{17,20}$/, 'Invalid guildId snowflake'),
});

/**
 * Validates and sanitizes an outgoing realtime event envelope.
 * Never allows sensitive transcript text to leak into guild rooms.
 */
export function validateRealtimeEvent(envelope) {
  const result = eventEnvelopeSchema.safeParse(envelope);
  if (!result.success) {
    const details = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    return { valid: false, error: details };
  }

  const sanitizedData = { ...result.data.data };
  // Never broadcast private ticket transcripts or voter identities in generic rooms
  delete sanitizedData.transcript;
  delete sanitizedData.password;
  delete sanitizedData.token;
  delete sanitizedData.accessToken;

  return {
    valid: true,
    event: { ...result.data, data: sanitizedData },
  };
}
