// ============================================================
// RAVIX — Idempotent Achievement Service
// ============================================================

import PlayerAchievement from '../../../database/models/PlayerAchievement.js';
import { ACHIEVEMENT_DEFINITIONS } from '../utils/gameConstants.js';
import { grantXp } from './xpService.js';
import { creditCoins } from './economyService.js';

/**
 * Pure check: evaluates whether a player snapshot meets an achievement's requirement.
 */
export function meetsRequirement(definition, playerSnapshot) {
  const { type, value } = definition.requirement;
  switch (type) {
    case 'wins':
      return (playerSnapshot.gamesWon || 0) >= value;
    case 'games_played':
      return (playerSnapshot.gamesPlayed || 0) >= value;
    case 'quiz_correct':
      return (playerSnapshot.gameStats?.quiz?.correctAnswers || 0) >= value;
    case 'tictactoe_wins':
      return (playerSnapshot.gameStats?.tictactoe?.won || 0) >= value;
    case 'max_dice_roll':
      return Boolean(playerSnapshot.gameStats?.dice?.maxRollHit);
    case 'level':
      return (playerSnapshot.level || 0) >= value;
    case 'daily_challenges':
      return (playerSnapshot.dailyChallengesCompleted || 0) >= value;
    case 'coins':
      return (playerSnapshot.coins || 0) >= value;
    default:
      return false;
  }
}

/**
 * Evaluates and idempotently unlocks all newly earned achievements for a player.
 */
export async function evaluateAchievements({ guildId, userId, username, player }) {
  const existing = await PlayerAchievement.find({ guildId, userId })
    .select('achievementId')
    .lean();
  const unlockedSet = new Set(existing.map((e) => e.achievementId));

  const newlyUnlocked = [];

  for (const def of ACHIEVEMENT_DEFINITIONS) {
    if (unlockedSet.has(def.id)) continue;
    if (!meetsRequirement(def, player)) continue;

    // Unique index prevents duplicate unlocks under concurrent calls
    try {
      await PlayerAchievement.create({
        guildId,
        userId,
        achievementId: def.id,
        unlockedAt: new Date(),
      });
    } catch (err) {
      if (err?.code === 11000) continue;
      throw err;
    }

    if (def.rewards?.xp > 0) {
      await grantXp({
        guildId,
        userId,
        username,
        amount: def.rewards.xp,
      });
    }
    if (def.rewards?.coins > 0) {
      await creditCoins({
        guildId,
        userId,
        username,
        amount: def.rewards.coins,
        type: 'achievement',
        description: `Achievement unlocked: ${def.name}`,
        idempotencyKey: `ach:${guildId}:${userId}:${def.id}`,
      });
    }

    newlyUnlocked.push(def);
  }

  return newlyUnlocked;
}

export async function getPlayerAchievements(guildId, userId) {
  const records = await PlayerAchievement.find({ guildId, userId })
    .sort({ unlockedAt: -1 })
    .lean();

  const map = new Map(ACHIEVEMENT_DEFINITIONS.map((d) => [d.id, d]));
  return records
    .map((r) => ({ ...map.get(r.achievementId), unlockedAt: r.unlockedAt }))
    .filter((a) => Boolean(a.id));
}
