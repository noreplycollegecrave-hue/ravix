// ============================================================
// RAVIX — Leaderboard Service (Server & Global)
// ============================================================

import Player from '../../../database/models/Player.js';
import Economy from '../../../database/models/Economy.js';

const MAX_LIMIT = 25;

function sanitizeLimit(limit) {
  return Math.min(Math.max(1, Number(limit) || 10), MAX_LIMIT);
}

/**
 * Fetches server or global leaderboard with pagination and privacy-safe projection.
 */
export async function getLeaderboardData({
  type = 'xp',
  guildId = null,
  scope = 'server',
  page = 1,
  limit = 10,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = sanitizeLimit(limit);
  const skip = (safePage - 1) * safeLimit;
  const isGlobal = scope === 'global';

  if (type === 'coins') {
    const query = isGlobal ? {} : { guildId };
    const [entries, total] = await Promise.all([
      Economy.find(query)
        .select('userId guildId username balance')
        .sort({ balance: -1, updatedAt: 1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      Economy.countDocuments(query),
    ]);
    return {
      entries,
      total,
      page: safePage,
      pages: Math.max(1, Math.ceil(total / safeLimit)),
      type,
      scope,
    };
  }

  const sortMap = {
    xp: { totalXp: -1, gamesWon: -1, updatedAt: 1 },
    level: { level: -1, totalXp: -1, updatedAt: 1 },
    wins: { gamesWon: -1, totalXp: -1, updatedAt: 1 },
    games: { gamesPlayed: -1, gamesWon: -1, updatedAt: 1 },
  };
  const sort = sortMap[type] ?? sortMap.xp;

  const query = isGlobal
    ? { profileVisibility: { $ne: 'private' } }
    : { guildId, profileVisibility: { $ne: 'private' } };

  const [entries, total] = await Promise.all([
    Player.find(query)
      .select('userId guildId username totalXp level gamesWon gamesPlayed gamesLost gamesDraw')
      .sort(sort)
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Player.countDocuments(query),
  ]);

  return {
    entries,
    total,
    page: safePage,
    pages: Math.max(1, Math.ceil(total / safeLimit)),
    type,
    scope,
  };
}

/**
 * Returns a player's rank position within a guild by totalXp.
 */
export async function getPlayerRankPosition(guildId, userId) {
  const player = await Player.findOne({ guildId, userId }).lean();
  if (!player) return null;

  const higherCount = await Player.countDocuments({
    guildId,
    totalXp: { $gt: player.totalXp },
  });

  return { rank: higherCount + 1, player };
}
