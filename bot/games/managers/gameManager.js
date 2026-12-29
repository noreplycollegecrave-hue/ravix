// ============================================================
// RAVIX — Centralized Multiplayer Game Manager
// ============================================================

import {
  createSession,
  getSessionById,
  completeSession,
  expireStaleSessions,
  findActiveUserSession,
} from './sessionManager.js';
import { validateTurn, getNextTurnPlayer } from './turnManager.js';
import {
  createPlayerChallenge,
  acceptChallenge,
  declineChallenge,
} from './challengeManager.js';
import { processMatchRewards } from '../services/rewardService.js';
import logger from '../../utils/logger.js';

let expiryTimer = null;

/**
 * Starts a periodic durable expiry sweep for stale persisted sessions.
 */
export function startSessionExpiryJob(intervalMs = 60_000) {
  if (expiryTimer) return;
  expireStaleSessions().catch((err) =>
    logger.error({ err: err.message }, 'Initial session expiry sweep failed')
  );
  expiryTimer = setInterval(() => {
    expireStaleSessions().catch((err) =>
      logger.error({ err: err.message }, 'Periodic session expiry sweep failed')
    );
  }, intervalMs);
  if (typeof expiryTimer.unref === 'function') {
    expiryTimer.unref();
  }
}

export function stopSessionExpiryJob() {
  if (expiryTimer) {
    clearInterval(expiryTimer);
    expiryTimer = null;
  }
}

export {
  createSession,
  getSessionById,
  completeSession,
  expireStaleSessions,
  findActiveUserSession,
  validateTurn,
  getNextTurnPlayer,
  createPlayerChallenge,
  acceptChallenge,
  declineChallenge,
  processMatchRewards,
};
