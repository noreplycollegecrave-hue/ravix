// ============================================================
// RAVIX Smart Emoji Engine — Asset Metadata Registry
// Tracks all 46 animated pack GIFs (bot/emoji/assets/animated/)
// plus the 12 core Batch 1 animated GIFs (assets/emojis/).
// ============================================================

import { EMOJI_FALLBACKS } from '../../../shared/constants/emojis.js';

export const EMOJI_ASSETS_DIR = 'bot/emoji/assets/animated';

export const EMOJI_PACK_46 = Object.freeze([
  // Brand & Status (7)
  { key: 'FOX', name: 'ravix_fox', file: 'bot/emoji/assets/animated/fox.gif', animated: true, category: 'Brand & Status', fallback: EMOJI_FALLBACKS.FOX },
  { key: 'STAR', name: 'ravix_star', file: 'bot/emoji/assets/animated/star.gif', animated: true, category: 'Brand & Status', fallback: EMOJI_FALLBACKS.STAR },
  { key: 'SUCCESS', name: 'ravix_success', file: 'bot/emoji/assets/animated/success.gif', animated: true, category: 'Brand & Status', fallback: EMOJI_FALLBACKS.SUCCESS },
  { key: 'ERROR', name: 'ravix_error', file: 'bot/emoji/assets/animated/error.gif', animated: true, category: 'Brand & Status', fallback: EMOJI_FALLBACKS.ERROR },
  { key: 'WARNING', name: 'ravix_warning', file: 'bot/emoji/assets/animated/warning.gif', animated: true, category: 'Brand & Status', fallback: EMOJI_FALLBACKS.WARNING },
  { key: 'UNKNOWN', name: 'ravix_unknown', file: 'bot/emoji/assets/animated/unknown.gif', animated: true, category: 'Brand & Status', fallback: EMOJI_FALLBACKS.UNKNOWN },
  { key: 'HEART_GREEN', name: 'ravix_heart_green', file: 'bot/emoji/assets/animated/heart_green.gif', animated: true, category: 'Brand & Status', fallback: EMOJI_FALLBACKS.HEART_GREEN },

  // System & Utilities (11)
  { key: 'PING', name: 'ravix_ping', file: 'bot/emoji/assets/animated/ping.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.PING },
  { key: 'CLOCK', name: 'ravix_clock', file: 'bot/emoji/assets/animated/clock.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.CLOCK },
  { key: 'TIMER', name: 'ravix_timer', file: 'bot/emoji/assets/animated/timer.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.TIMER },
  { key: 'MEMORY', name: 'ravix_memory', file: 'bot/emoji/assets/animated/memory.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.MEMORY },
  { key: 'GLOBE', name: 'ravix_globe', file: 'bot/emoji/assets/animated/globe.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.GLOBE },
  { key: 'BOT', name: 'ravix_bot', file: 'bot/emoji/assets/animated/bot.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.BOT },
  { key: 'TAG', name: 'ravix_tag', file: 'bot/emoji/assets/animated/tag.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.TAG },
  { key: 'DOCS', name: 'ravix_docs', file: 'bot/emoji/assets/animated/docs.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.DOCS },
  { key: 'GEAR', name: 'ravix_gear', file: 'bot/emoji/assets/animated/gear.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.GEAR },
  { key: 'SERVER', name: 'ravix_server', file: 'bot/emoji/assets/animated/server.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.SERVER },
  { key: 'CALENDAR', name: 'ravix_calendar', file: 'bot/emoji/assets/animated/calendar.gif', animated: true, category: 'System & Utilities', fallback: EMOJI_FALLBACKS.CALENDAR },

  // Community & Server Management (5)
  { key: 'USERS', name: 'ravix_users', file: 'bot/emoji/assets/animated/users.gif', animated: true, category: 'Community', fallback: EMOJI_FALLBACKS.USERS },
  { key: 'CHAT', name: 'ravix_chat', file: 'bot/emoji/assets/animated/chat.gif', animated: true, category: 'Community', fallback: EMOJI_FALLBACKS.CHAT },
  { key: 'ROLES', name: 'ravix_roles', file: 'bot/emoji/assets/animated/roles.gif', animated: true, category: 'Community', fallback: EMOJI_FALLBACKS.ROLES },
  { key: 'USER', name: 'ravix_user', file: 'bot/emoji/assets/animated/user.gif', animated: true, category: 'Community', fallback: EMOJI_FALLBACKS.USER },
  { key: 'JOIN', name: 'ravix_join', file: 'bot/emoji/assets/animated/join.gif', animated: true, category: 'Community', fallback: EMOJI_FALLBACKS.JOIN },

  // Gaming & Competitive (13)
  { key: 'GAME', name: 'ravix_game', file: 'bot/emoji/assets/animated/game.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.GAME },
  { key: 'TROPHY', name: 'ravix_trophy', file: 'bot/emoji/assets/animated/trophy.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.TROPHY },
  { key: 'MEDAL_1', name: 'ravix_medal_1', file: 'bot/emoji/assets/animated/medal_1.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.MEDAL_1 },
  { key: 'MEDAL_2', name: 'ravix_medal_2', file: 'bot/emoji/assets/animated/medal_2.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.MEDAL_2 },
  { key: 'MEDAL_3', name: 'ravix_medal_3', file: 'bot/emoji/assets/animated/medal_3.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.MEDAL_3 },
  { key: 'MEDAL_HONOR', name: 'ravix_medal_honor', file: 'bot/emoji/assets/animated/medal_honor.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.MEDAL_HONOR },
  { key: 'FIRE', name: 'ravix_fire', file: 'bot/emoji/assets/animated/fire.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.FIRE },
  { key: 'CHART', name: 'ravix_chart', file: 'bot/emoji/assets/animated/chart.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.CHART },
  { key: 'TREND_UP', name: 'ravix_trend_up', file: 'bot/emoji/assets/animated/trend_up.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.TREND_UP },
  { key: 'TREND_DOWN', name: 'ravix_trend_down', file: 'bot/emoji/assets/animated/trend_down.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.TREND_DOWN },
  { key: 'SWORDS', name: 'ravix_swords', file: 'bot/emoji/assets/animated/swords.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.SWORDS },
  { key: 'HANDSHAKE', name: 'ravix_handshake', file: 'bot/emoji/assets/animated/handshake.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.HANDSHAKE },
  { key: 'PARTY', name: 'ravix_party', file: 'bot/emoji/assets/animated/party.gif', animated: true, category: 'Gaming & Competitive', fallback: EMOJI_FALLBACKS.PARTY },

  // Mini-Games (2)
  { key: 'TTT_EMPTY', name: 'ravix_ttt_empty', file: 'bot/emoji/assets/animated/ttt_empty.gif', animated: true, category: 'Mini-Games', fallback: EMOJI_FALLBACKS.TTT_EMPTY },
  { key: 'TTT_X', name: 'ravix_ttt_x', file: 'bot/emoji/assets/animated/ttt_x.gif', animated: true, category: 'Mini-Games', fallback: EMOJI_FALLBACKS.TTT_X },

  // Economy (2)
  { key: 'MONEY', name: 'ravix_money', file: 'bot/emoji/assets/animated/money.gif', animated: true, category: 'Economy', fallback: EMOJI_FALLBACKS.MONEY },
  { key: 'BANK', name: 'ravix_bank', file: 'bot/emoji/assets/animated/bank.gif', animated: true, category: 'Economy', fallback: EMOJI_FALLBACKS.BANK },

  // General Interactions (6)
  { key: 'LOCK', name: 'ravix_lock', file: 'bot/emoji/assets/animated/lock.gif', animated: true, category: 'General Interactions', fallback: EMOJI_FALLBACKS.LOCK },
  { key: 'WAVE', name: 'ravix_wave', file: 'bot/emoji/assets/animated/wave.gif', animated: true, category: 'General Interactions', fallback: EMOJI_FALLBACKS.WAVE },
  { key: 'IDEA', name: 'ravix_idea', file: 'bot/emoji/assets/animated/idea.gif', animated: true, category: 'General Interactions', fallback: EMOJI_FALLBACKS.IDEA },
  { key: 'UPVOTE', name: 'ravix_upvote', file: 'bot/emoji/assets/animated/upvote.gif', animated: true, category: 'General Interactions', fallback: EMOJI_FALLBACKS.UPVOTE },
  { key: 'DOWNVOTE', name: 'ravix_downvote', file: 'bot/emoji/assets/animated/downvote.gif', animated: true, category: 'General Interactions', fallback: EMOJI_FALLBACKS.DOWNVOTE },
  { key: 'HOURGLASS', name: 'ravix_hourglass', file: 'bot/emoji/assets/animated/hourglass.gif', animated: true, category: 'General Interactions', fallback: EMOJI_FALLBACKS.HOURGLASS },
]);

export const EMOJI_CORE_12 = Object.freeze([
  { key: 'ONLINE', name: 'ravix_online', file: 'assets/emojis/ravix_online.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.ONLINE },
  { key: 'MODERATE', name: 'ravix_moderate', file: 'assets/emojis/ravix_moderate.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.MODERATE },
  { key: 'HIGH', name: 'ravix_high', file: 'assets/emojis/ravix_high.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.HIGH },
  { key: 'TTT_O', name: 'ravix_ttt_o', file: 'assets/emojis/ravix_ttt_o.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.TTT_O },
  { key: 'SPARKLES', name: 'ravix_sparkles', file: 'assets/emojis/ravix_sparkles.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.SPARKLES },
  { key: 'REFRESH', name: 'ravix_refresh', file: 'assets/emojis/ravix_refresh.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.REFRESH },
  { key: 'GEM', name: 'ravix_gem', file: 'assets/emojis/ravix_gem.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.GEM },
  { key: 'COIN', name: 'ravix_coin', file: 'assets/emojis/ravix_coin.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.COIN },
  { key: 'BOLT', name: 'ravix_bolt', file: 'assets/emojis/ravix_bolt.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.BOLT },
  { key: 'SHIELD', name: 'ravix_shield', file: 'assets/emojis/ravix_shield.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.SHIELD },
  { key: 'CROWN', name: 'ravix_crown', file: 'assets/emojis/ravix_crown.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.CROWN },
  { key: 'SIGNAL', name: 'ravix_signal', file: 'assets/emojis/ravix_signal.gif', animated: true, category: 'Core Live', fallback: EMOJI_FALLBACKS.SIGNAL },
]);

export const EMOJI_ASSET_METADATA = Object.freeze([...EMOJI_CORE_12, ...EMOJI_PACK_46]);

export function findAssetMetadata(nameOrKey) {
  const target = String(nameOrKey || '').trim().toLowerCase();
  return (
    EMOJI_ASSET_METADATA.find(
      (m) => m.name.toLowerCase() === target || m.key.toLowerCase() === target
    ) ?? null
  );
}
