// ============================================================
// RAVIX — Multiplayer Challenge & Daily Challenge Manager
// ============================================================

import DailyChallenge from '../../../database/models/DailyChallenge.js';
import { createSession, getSessionById } from './sessionManager.js';
import { SESSION_DEFAULTS } from '../utils/gameConstants.js';

export function getTodayDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
}

/**
 * Creates a pending player-vs-player game challenge invitation.
 */
export async function createPlayerChallenge({ guildId, channelId, gameType, challenger, opponent }) {
  if (!challenger?.userId || !opponent?.userId) {
    throw new Error('Both players must have valid Discord user IDs.');
  }
  if (challenger.userId === opponent.userId) {
    throw new Error('You cannot challenge yourself.');
  }

  return createSession({
    guildId,
    channelId,
    gameType,
    status: 'pending',
    players: [
      { userId: challenger.userId, username: challenger.username, isReady: true, score: 0 },
      { userId: opponent.userId, username: opponent.username, isReady: false, score: 0 },
    ],
    gameState: { challengerId: challenger.userId, opponentId: opponent.userId },
    ttlMs: SESSION_DEFAULTS.CHALLENGE_TTL_MS,
  });
}

/**
 * Accepts a pending challenge invitation. Only the invited opponent can accept.
 */
export async function acceptChallenge(sessionId, userId) {
  const session = await getSessionById(sessionId);
  if (!session || session.status !== 'pending') {
    throw new Error('This challenge is no longer pending.');
  }
  if (session.expiresAt && session.expiresAt.getTime() <= Date.now()) {
    session.status = 'expired';
    await session.save();
    throw new Error('This challenge has expired.');
  }
  if (session.gameState?.opponentId !== userId) {
    throw new Error('Only the challenged player can accept this invite.');
  }

  session.status = 'active';
  session.startedAt = new Date();
  session.expiresAt = new Date(Date.now() + SESSION_DEFAULTS.TTL_MS);
  session.currentTurn = session.gameState.challengerId;
  session.players = session.players.map((p) =>
    p.userId === userId ? { ...p.toObject?.() ?? p, isReady: true } : p
  );
  await session.save();
  return session;
}

/**
 * Rejects/cancels a pending challenge. Either participant can decline/cancel.
 */
export async function declineChallenge(sessionId, userId) {
  const session = await getSessionById(sessionId);
  if (!session || session.status !== 'pending') {
    throw new Error('This challenge is no longer pending.');
  }
  const isParticipant = session.players.some((p) => p.userId === userId);
  if (!isParticipant) {
    throw new Error('You are not part of this challenge.');
  }

  session.status = 'cancelled';
  session.endedAt = new Date();
  await session.save();
  return session;
}

/**
 * Gets or initializes a player's Daily Challenge document for today.
 */
export async function getOrCreateDailyChallenge(guildId, userId, dateKey = getTodayDateKey()) {
  const defaultObjectives = [
    { id: 'win_2', label: 'Win 2 games', type: 'win_games', target: 2, progress: 0, completed: false },
    { id: 'quiz_3', label: 'Answer 3 quiz questions correctly', type: 'quiz_correct', target: 3, progress: 0, completed: false },
    { id: 'earn_xp_100', label: 'Earn 100 XP from games', type: 'earn_xp', target: 100, progress: 0, completed: false },
  ];

  return DailyChallenge.findOneAndUpdate(
    { guildId, userId, dateKey },
    {
      $setOnInsert: {
        guildId,
        userId,
        dateKey,
        objectives: defaultObjectives,
        rewardXp: 200,
        rewardCoins: 150,
        claimed: false,
      },
    },
    { upsert: true, new: true }
  );
}

/**
 * Increments progress for matching daily challenge objective types.
 */
export async function recordDailyProgress(guildId, userId, type, amount = 1) {
  const challenge = await getOrCreateDailyChallenge(guildId, userId);
  let changed = false;

  for (const obj of challenge.objectives) {
    if (obj.type === type && !obj.completed) {
      obj.progress = Math.min(obj.target, obj.progress + amount);
      if (obj.progress >= obj.target) {
        obj.completed = true;
      }
      changed = true;
    }
  }

  if (changed) {
    challenge.markModified('objectives');
    await challenge.save();
  }
  return challenge;
}
