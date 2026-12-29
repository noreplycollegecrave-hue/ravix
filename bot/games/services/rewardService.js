// ============================================================
// RAVIX — Centralized Idempotent Reward Pipeline
// ============================================================

import GameSession from '../../../database/models/GameSession.js';
import GameHistory from '../../../database/models/GameHistory.js';
import Player from '../../../database/models/Player.js';
import { DEFAULT_REWARDS } from '../utils/gameConstants.js';
import { grantXp } from './xpService.js';
import { creditCoins } from './economyService.js';
import { evaluateAchievements } from './achievementService.js';
import { recordDailyProgress } from '../managers/challengeManager.js';

/**
 * Computes the favorite game key from a player's gameStats object.
 */
function detectFavoriteGame(gameStats = {}) {
  let bestKey = null;
  let bestCount = 0;
  for (const [key, data] of Object.entries(gameStats)) {
    const played = data?.played || 0;
    if (played > bestCount) {
      bestCount = played;
      bestKey = key;
    }
  }
  return bestKey;
}

/**
 * Single centralized reward pipeline for all completed games.
 * Safe against duplicate execution via atomic rewardsProcessed flag on GameSession.
 */
export async function processMatchRewards({
  sessionId,
  guildId,
  gameType,
  players, // [{ userId, username, result: 'win'|'loss'|'draw' }]
  winnerId = null,
  duration = 0,
  gameData = {},
}) {
  if (!sessionId || !guildId || !Array.isArray(players) || players.length === 0) {
    throw new Error('Invalid reward payload.');
  }

  // Atomically claim reward processing on the GameSession (if persisted)
  const claimedSession = await GameSession.findOneAndUpdate(
    { sessionId, rewardsProcessed: { $ne: true } },
    { $set: { rewardsProcessed: true, status: 'completed', completedAt: new Date(), winnerId } },
    { new: true }
  );

  // If a persisted session exists AND was already rewarded, abort idempotently
  if (!claimedSession) {
    const existingHistory = await GameHistory.findOne({ sessionId }).lean();
    if (existingHistory) {
      return { duplicate: true, history: existingHistory, playerResults: [] };
    }
  }

  const rewardTable = DEFAULT_REWARDS[gameType] ?? DEFAULT_REWARDS.rps;
  const statKey = gameType === 'numberguess' ? 'numberGuess' : gameType;
  const playerResults = [];
  const historyPlayers = [];

  for (const p of players) {
    if (!p?.userId || p.result === undefined) continue;

    const reward = rewardTable[p.result] ?? { xp: 10, coins: 0 };

    // 1. Grant XP
    const xpResult = reward.xp > 0
      ? await grantXp({
          guildId,
          userId: p.userId,
          username: p.username,
          amount: reward.xp,
        })
      : null;

    // 2. Grant coins (idempotent per session+user)
    if (reward.coins > 0) {
      await creditCoins({
        guildId,
        userId: p.userId,
        username: p.username,
        amount: reward.coins,
        type: p.result === 'win' ? 'game_win' : p.result === 'draw' ? 'game_draw' : 'game_loss',
        description: `${gameType} (${p.result})`,
        idempotencyKey: `reward:${sessionId}:${p.userId}`,
      });
    }

    // 3. Update player game stats
    const inc = {
      gamesPlayed: 1,
      [`gameStats.${statKey}.played`]: 1,
    };
    if (p.result === 'win') {
      inc.gamesWon = 1;
      inc[`gameStats.${statKey}.won`] = 1;
      inc.winStreak = 1;
    } else if (p.result === 'loss') {
      inc.gamesLost = 1;
    } else {
      inc.gamesDraw = 1;
    }

    const updatedPlayer = await Player.findOneAndUpdate(
      { guildId, userId: p.userId },
      {
        $inc: inc,
        $set: { username: p.username },
      },
      { upsert: true, new: true }
    );

    if (p.result === 'loss') {
      updatedPlayer.winStreak = 0;
    } else if (p.result === 'win' && updatedPlayer.winStreak > updatedPlayer.bestWinStreak) {
      updatedPlayer.bestWinStreak = updatedPlayer.winStreak;
    }
    if (gameData?.maxRollHit && statKey === 'dice') {
      updatedPlayer.gameStats.dice.maxRollHit = true;
    }
    if (gameData?.quizCorrectCount && statKey === 'quiz') {
      updatedPlayer.gameStats.quiz.correctAnswers =
        (updatedPlayer.gameStats.quiz.correctAnswers || 0) + gameData.quizCorrectCount;
    }

    updatedPlayer.favoriteGame = detectFavoriteGame(updatedPlayer.gameStats);
    await updatedPlayer.save();

    // 4. Daily challenge progress
    if (p.result === 'win') {
      await recordDailyProgress(guildId, p.userId, 'win_games', 1).catch(() => {});
    }
    if (reward.xp > 0) {
      await recordDailyProgress(guildId, p.userId, 'earn_xp', reward.xp).catch(() => {});
    }

    // 5. Evaluate achievements idempotently
    const unlockedAchievements = await evaluateAchievements({
      guildId,
      userId: p.userId,
      username: p.username,
      player: updatedPlayer,
    });

    historyPlayers.push({
      userId: p.userId,
      username: p.username,
      result: p.result,
      xpEarned: reward.xp,
      coinsEarned: reward.coins,
    });

    playerResults.push({
      userId: p.userId,
      username: p.username,
      result: p.result,
      xpEarned: reward.xp,
      coinsEarned: reward.coins,
      leveledUp: xpResult?.leveledUp ?? false,
      newLevel: xpResult?.newLevel ?? updatedPlayer.level,
      achievements: unlockedAchievements,
    });
  }

  // 6. Persist GameHistory (unique sessionId prevents duplicate history rows)
  let history = null;
  try {
    history = await GameHistory.create({
      guildId,
      sessionId,
      gameType,
      players: historyPlayers,
      winner: winnerId,
      winnerId,
      result: winnerId ? 'win' : 'draw',
      duration,
      gameData,
    });
  } catch (err) {
    if (err?.code !== 11000) throw err;
    history = await GameHistory.findOne({ sessionId }).lean();
  }

  return { duplicate: false, history, playerResults };
}
