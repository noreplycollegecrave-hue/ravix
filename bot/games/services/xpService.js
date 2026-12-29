// ============================================================
// RAVIX — Centralized XP & Leveling Service
// ============================================================
// Default quadratic formula: XP required for next level = 100 * currentLevel^2
// (Level 0 -> 1 requires 100 XP, Level 1 -> 2 requires 100 XP, Level 2 -> 3 requires 400 XP, etc.)

import Player from '../../../database/models/Player.js';

/**
 * Pure helper: XP required to advance from `level` to `level + 1`.
 */
export function xpRequiredForNextLevel(level, base = 100) {
  const safeLevel = Math.max(0, Math.floor(level));
  if (safeLevel <= 1) return base;
  return base * safeLevel * safeLevel;
}

/**
 * Pure helper: computes { level, xpIntoLevel, xpForNextLevel } from totalXp.
 * Handles multi-level jumps accurately.
 */
export function calculateLevelFromTotalXp(totalXp, base = 100) {
  const safeXp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 0;
  let accumulated = 0;

  while (true) {
    const needed = xpRequiredForNextLevel(level, base);
    if (accumulated + needed > safeXp) {
      return {
        level,
        xpIntoLevel: safeXp - accumulated,
        xpForNextLevel: needed,
      };
    }
    accumulated += needed;
    level++;
  }
}

/**
 * Applies a positive XP gain (with optional multiplier) to a Player document atomically.
 * Rejects negative/invalid XP amounts.
 */
export async function grantXp({ guildId, userId, username, amount, multiplier = 1, base = 100 }) {
  const raw = Math.floor((Number(amount) || 0) * Math.max(0, Number(multiplier) || 1));
  if (raw <= 0) {
    throw new Error('XP grant amount must be positive.');
  }

  const player = await Player.findOneAndUpdate(
    { guildId, userId },
    {
      $inc: { totalXp: raw, xp: raw },
      $set: { username, lastXpAt: new Date() },
    },
    { upsert: true, new: true }
  );

  const oldLevel = player.level || 0;
  const { level: newLevel, xpIntoLevel, xpForNextLevel } = calculateLevelFromTotalXp(player.totalXp, base);
  const leveledUp = newLevel > oldLevel;

  if (newLevel !== player.level) {
    player.level = newLevel;
    await player.save();
  }

  return {
    player,
    xpAwarded: raw,
    oldLevel,
    newLevel,
    leveledUp,
    levelsGained: Math.max(0, newLevel - oldLevel),
    xpIntoLevel,
    xpForNextLevel,
  };
}
