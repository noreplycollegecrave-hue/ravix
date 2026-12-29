// ============================================================
// RAVIX — Game & Economy Validation Helpers
// ============================================================

import { SESSION_DEFAULTS } from './gameConstants.js';

export function isValidSnowflake(id) {
  return typeof id === 'string' && /^\d{17,20}$/.test(id);
}

export function validatePositiveAmount(amount, max = 1_000_000) {
  const num = Number(amount);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num <= 0) {
    return { valid: false, error: 'Amount must be a positive whole number.' };
  }
  if (num > max) {
    return { valid: false, error: `Amount cannot exceed ${max.toLocaleString()}.` };
  }
  return { valid: true, value: num };
}

export function validateDiceConfig(count = 1, sides = 6) {
  const c = Number(count);
  const s = Number(sides);
  if (!Number.isInteger(c) || c < 1 || c > SESSION_DEFAULTS.MAX_DICE_COUNT) {
    return { valid: false, error: `Dice count must be between 1 and ${SESSION_DEFAULTS.MAX_DICE_COUNT}.` };
  }
  if (!Number.isInteger(s) || s < SESSION_DEFAULTS.MIN_DICE_SIDES || s > SESSION_DEFAULTS.MAX_DICE_SIDES) {
    return { valid: false, error: `Dice sides must be between ${SESSION_DEFAULTS.MIN_DICE_SIDES} and ${SESSION_DEFAULTS.MAX_DICE_SIDES}.` };
  }
  return { valid: true, count: c, sides: s };
}

export function canInteractWithSession(session, userId) {
  if (!session) {
    return { allowed: false, reason: 'This game session does not exist.' };
  }
  if (['finished', 'completed', 'cancelled', 'expired', 'timeout'].includes(session.status)) {
    return { allowed: false, reason: 'This game session has already ended.' };
  }
  if (session.expiresAt && new Date(session.expiresAt).getTime() <= Date.now()) {
    return { allowed: false, reason: 'This game session has expired.' };
  }
  const isParticipant = session.players?.some((p) => p.userId === userId);
  if (!isParticipant) {
    return { allowed: false, reason: 'You are not a participant in this game session.' };
  }
  return { allowed: true };
}
