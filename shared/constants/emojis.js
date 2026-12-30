// ============================================================
// RAVIX — Centralized Emoji & Sticker Registry
// ============================================================
// Swap any emoji here with a Unicode emoji or a custom Discord
// emoji (`<:name:id>` / `<a:name:id>`) to update it everywhere.

export const EMOJIS = {
  // Brand & Core
  FOX: '🦊',
  SPARKLES: '<a:ravix_sparkles:1587670192962412574>',
  STAR: '⭐',
  SUCCESS: '✦',
  ERROR: '✖',
  WARNING: '⚠',
  REFRESH: '<a:ravix_refresh:1587671592568356944>',
  ONLINE: '<a:ravix_online:1587670339960316084>',
  MODERATE: '<a:ravix_moderate:1587671328117358778>',
  HIGH: '<a:ravix_high:1587671484745121816>',
  UNKNOWN: '⚪',
  HEART_GREEN: '💚',

  // Utility & System
  PING: '🏓',
  SIGNAL: '<a:ravix_signal:1587672088540479518>',
  BOLT: '<a:ravix_bolt:1587671863058767935>',
  CLOCK: '⏱️',
  TIMER: '🕒',
  MEMORY: '💾',
  GLOBE: '🌐',
  BOT: '🤖',
  ID: '<a:vibrator:1505949879485075640>',
  TAG: '🏷️',
  DOCS: '📚',
  GEAR: '⚙️',
  SERVER: '🏰',
  CROWN: '<a:ravix_crown:1587671977915842732>',
  CALENDAR: '📅',
  USERS: '👥',
  CHAT: '💬',
  ROLES: '🎭',
  USER: '👤',
  JOIN: '📥',

  // Gaming & Arena
  GAME: '🎮',
  TROPHY: '🏆',
  MEDAL_1: '🥇',
  MEDAL_2: '🥈',
  MEDAL_3: '🥉',
  MEDAL_HONOR: '🏅',
  FIRE: '🔥',
  CHART: '📊',
  TREND_UP: '📈',
  TREND_DOWN: '📉',
  SWORDS: '⚔️',
  HANDSHAKE: '🤝',
  PARTY: '🎉',

  // Tic-Tac-Toe Board
  TTT_EMPTY: '⬜',
  TTT_X: '❌',
  TTT_O: '<a:ravix_ttt_o:1587670474316324998>',

  // Economy
  GEM: '<a:ravix_gem:1587669912162271265>',
  COIN: '<a:ravix_coin:1587671755508424806>',
  MONEY: '💰',
  BANK: '🏦',

  // Moderation & Community
  SHIELD: '<a:ravix_shield:1587670049357959290>',
  LOCK: '🔐',
  WAVE: '👋',
  IDEA: '💡',
  UPVOTE: '👍',
  DOWNVOTE: '👎',
  HOURGLASS: '⏳',
};

export const MEDAL_EMOJIS = [EMOJIS.MEDAL_1, EMOJIS.MEDAL_2, EMOJIS.MEDAL_3];

/**
 * Custom Discord Sticker IDs (optional).
 * Upload stickers in your Discord server, paste their ID strings below,
 * and pass `stickers: [STICKERS.WELCOME].filter(Boolean)` in messages.
 */
export const STICKERS = {
  WELCOME: null,
  GOODBYE: null,
  LEVEL_UP: null,
  VICTORY: null,
  DRAW: null,
  GIVEAWAY: null,
  TICKET: null,
};

/**
 * Returns an emoji by key with a safe fallback string.
 */
export function getEmoji(key, fallback = '') {
  return EMOJIS[key] ?? fallback;
}

/**
 * Returns an array containing the sticker ID if configured, otherwise [].
 */
export function getStickerArray(key) {
  const id = STICKERS[key];
  return id ? [String(id)] : [];
}
