// ============================================================
// RAVIX — Persistent Game Session Manager
// ============================================================

import { v4 as uuidv4 } from 'uuid';
import GameSession from '../../../database/models/GameSession.js';
import { SESSION_DEFAULTS } from '../utils/gameConstants.js';
import logger from '../../utils/logger.js';

export function generateSessionId() {
  return `gx_${uuidv4().replace(/-/g, '').slice(0, 12)}`;
}

/**
 * Checks if a user already has an active/pending incompatible session in the guild.
 */
export async function findActiveUserSession(guildId, userId, gameType = null) {
  const query = {
    guildId,
    status: { $in: ['waiting', 'pending', 'active'] },
    expiresAt: { $gt: new Date() },
    'players.userId': userId,
  };
  if (gameType) query.gameType = gameType;
  return GameSession.findOne(query);
}

/**
 * Creates a persisted multiplayer/single-player GameSession.
 */
export async function createSession({
  guildId,
  channelId,
  gameType,
  players,
  gameState = {},
  currentTurn = null,
  status = 'active',
  ttlMs = SESSION_DEFAULTS.TTL_MS,
}) {
  const sessionId = generateSessionId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlMs);

  return GameSession.create({
    sessionId,
    guildId,
    channelId,
    gameType,
    status,
    players,
    gameState,
    gameData: gameState,
    currentTurn,
    startedAt: status === 'active' ? now : null,
    expiresAt,
  });
}

export async function getSessionById(sessionId) {
  return GameSession.findOne({ sessionId });
}

/**
 * Marks a session as completed atomically so it cannot be completed/rewarded twice.
 */
export async function completeSession(sessionId, { winnerId = null, gameState = null, players = null } = {}) {
  const update = {
    status: 'completed',
    winner: winnerId,
    winnerId,
    endedAt: new Date(),
    completedAt: new Date(),
  };
  if (gameState !== null) {
    update.gameState = gameState;
    update.gameData = gameState;
  }
  if (players !== null) {
    update.players = players;
  }

  return GameSession.findOneAndUpdate(
    { sessionId, status: { $in: ['active', 'waiting', 'pending'] } },
    { $set: update },
    { new: true }
  );
}

/**
 * Expires all overdue sessions (safe to run on bot startup and periodically).
 */
export async function expireStaleSessions(now = new Date()) {
  const result = await GameSession.updateMany(
    {
      status: { $in: ['waiting', 'pending', 'active'] },
      expiresAt: { $lte: now },
    },
    {
      $set: { status: 'expired', endedAt: now },
    }
  );
  if (result.modifiedCount > 0) {
    logger.info({ expiredCount: result.modifiedCount }, 'Expired stale game sessions');
  }
  return result.modifiedCount;
}
