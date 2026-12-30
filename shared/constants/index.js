// ============================================================
// RAVIX - Shared Constants
// ============================================================

export const COLORS = {
  PRIMARY: 0x8B5CF6,       // Primary Purple
  LAVENDER: 0xC4B5FD,      // Neon Lavender
  CYAN: 0x22D3EE,          // Electric Cyan
  PINK: 0xF472B6,          // Cute Pink
  SUCCESS: 0x22C55E,       // Green
  ERROR: 0xEF4444,         // Red
  WARNING: 0xF59E0B,       // Amber
  INFO: 0x3B82F6,          // Blue
  DARK: 0x11111B,          // Dark Background
};

export const XP = {
  MIN_PER_MESSAGE: 5,
  MAX_PER_MESSAGE: 15,
  COOLDOWN_MS: 60_000,       // 1 minute anti-farm cooldown
  GAME_WIN: 50,
  GAME_LOSS: 10,
  GAME_DRAW: 20,
  DAILY_BONUS: 100,
  LEVEL_BASE: 100,           // XP needed for level 1→2
  LEVEL_MULTIPLIER: 1.5,     // Each level needs 1.5x more XP
};

export const ECONOMY = {
  DAILY_MIN: 100,
  DAILY_MAX: 300,
  WEEKLY_MIN: 500,
  WEEKLY_MAX: 1500,
  WORK_MIN: 50,
  WORK_MAX: 200,
  WORK_COOLDOWN_HOURS: 4,
  DAILY_COOLDOWN_HOURS: 20,
  WEEKLY_COOLDOWN_HOURS: 164,
  STARTING_BALANCE: 100,
  GAME_WIN_COINS: 25,
  GAME_LOSS_COINS: 0,
  MAX_TRANSFER: 1_000_000,
};

export const MODERATION = {
  MAX_WARNINGS_BEFORE_TIMEOUT: 3,
  MAX_WARNINGS_BEFORE_BAN: 5,
  DEFAULT_TIMEOUT_DURATION: 10 * 60 * 1000, // 10 minutes in ms
  MAX_BULK_DELETE: 100,
  WARN_EXPIRY_DAYS: 30,
};

export const GAMES = {
  TIMEOUT_MS: 60_000,          // 1 minute for a player to make a move
  MAX_ROOM_SIZE: 10,
  MIN_QUIZ_QUESTIONS: 5,
  MAX_QUIZ_QUESTIONS: 20,
  TOURNAMENT_MIN_PLAYERS: 4,
  TOURNAMENT_MAX_PLAYERS: 32,
};

export const TICKETS = {
  MAX_OPEN_PER_USER: 1,
  MAX_CATEGORIES: 10,
  AUTO_CLOSE_DAYS: 7,
};

export const GIVEAWAYS = {
  MIN_DURATION_MINUTES: 1,
  MAX_DURATION_DAYS: 30,
  MAX_WINNERS: 20,
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 50,
};

export const PERMISSIONS = {
  MANAGE_SERVER: 'ManageGuild',
  MANAGE_MEMBERS: 'ManageRoles',
  MODERATE_MEMBERS: 'ModerateMembers',
  KICK_MEMBERS: 'KickMembers',
  BAN_MEMBERS: 'BanMembers',
  MANAGE_CHANNELS: 'ManageChannels',
  MANAGE_MESSAGES: 'ManageMessages',
  ADMINISTRATOR: 'Administrator',
};

export const AUTOMOD = {
  SPAM_MAX_MESSAGES: 5,
  SPAM_WINDOW_MS: 5_000,
  FLOOD_MAX_CHARS: 2000,
  CAPS_THRESHOLD_PERCENT: 70,
  CAPS_MIN_LENGTH: 10,
  MENTION_MAX: 5,
  DUPLICATE_WINDOW_MS: 10_000,
  DUPLICATE_MAX: 3,
};

export { EMOJIS, MEDAL_EMOJIS, STICKERS, getEmoji, getStickerArray } from './emojis.js';
