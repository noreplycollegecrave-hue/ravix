import Player from '../../database/models/Player.js';
import { XP } from '../../shared/constants/index.js';
import { incrementStat } from './guildService.js';
import logger from '../utils/logger.js';

/**
 * Gets or creates a player document.
 */
export async function getOrCreatePlayer(userId, guildId, username, avatar = null) {
  let player = await Player.findOne({ userId, guildId });
  if (!player) {
    player = await Player.create({ userId, guildId, username, avatar });
  } else if (player.username !== username) {
    player.username = username;
    player.avatar = avatar;
    await player.save();
  }
  return player;
}

/**
 * Awards XP to a player, handles leveling up.
 * Returns { player, leveledUp, oldLevel, newLevel }
 */
export async function awardXp(userId, guildId, username, xpAmount) {
  const player = await Player.findOneAndUpdate(
    { userId, guildId },
    { $inc: { totalXp: xpAmount }, $set: { username, lastXpAt: new Date() } },
    { upsert: true, new: true }
  );

  const { level: newLevel } = Player.levelFromXp(player.totalXp);
  const oldLevel = player.level;
  const leveledUp = newLevel > oldLevel;

  if (leveledUp) {
    player.level = newLevel;
    player.xp = player.totalXp; // keep totalXp as source of truth
    await player.save();
    await incrementStat(guildId, 'totalXpDistributed', xpAmount);
    logger.debug(`${username} leveled up: ${oldLevel} → ${newLevel} in guild ${guildId}`);
  }

  return { player, leveledUp, oldLevel, newLevel };
}

/**
 * Updates game stats after a game ends.
 * result: 'win' | 'loss' | 'draw'
 */
export async function recordGameResult(userId, guildId, username, gameType, result) {
  const inc = {
    gamesPlayed: 1,
    [`gameStats.${gameType}.played`]: 1,
  };

  if (result === 'win') {
    inc.gamesWon = 1;
    inc.winStreak = 1;
    inc[`gameStats.${gameType}.won`] = 1;
  } else if (result === 'loss') {
    inc.gamesLost = 1;
  } else {
    inc.gamesDraw = 1;
  }

  const player = await Player.findOneAndUpdate(
    { userId, guildId },
    { $inc: inc, $set: { username } },
    { upsert: true, new: true }
  );

  // Reset streak on loss
  if (result === 'loss' && player.winStreak > 0) {
    await Player.updateOne({ userId, guildId }, { $set: { winStreak: 0 } });
    player.winStreak = 0;
  }

  // Update best streak
  if (result === 'win' && player.winStreak > player.bestWinStreak) {
    await Player.updateOne({ userId, guildId }, { $set: { bestWinStreak: player.winStreak } });
  }

  await incrementStat(guildId, 'totalGamesPlayed');
  return player;
}

/**
 * Gets the leaderboard for a guild (by XP).
 */
export async function getLeaderboard(guildId, type = 'xp', limit = 10, skip = 0) {
  const sortField = type === 'wins' ? 'gamesWon' : 'totalXp';
  return Player.find({ guildId })
    .sort({ [sortField]: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
}

/**
 * Gets a player's rank in the guild by XP.
 */
export async function getPlayerRank(userId, guildId) {
  const player = await Player.findOne({ userId, guildId }).lean();
  if (!player) return null;
  const rank = await Player.countDocuments({ guildId, totalXp: { $gt: player.totalXp } });
  return { rank: rank + 1, player };
}

/**
 * Checks XP cooldown. Returns true if the player can earn XP.
 */
export async function canEarnXp(userId, guildId, cooldownMs) {
  const player = await Player.findOne({ userId, guildId }, { lastXpAt: 1 }).lean();
  if (!player || !player.lastXpAt) return true;
  return Date.now() - player.lastXpAt.getTime() >= cooldownMs;
}
