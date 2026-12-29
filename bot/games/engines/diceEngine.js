// ============================================================
// RAVIX — Dice Engine (Pure Logic)
// ============================================================

import { validateDiceConfig } from '../utils/gameValidation.js';

/**
 * Rolls `count` dice with `sides` faces each.
 * Returns { valid, count, sides, rolls, total, maxPossible, hitMax }.
 */
export function rollDice({ count = 1, sides = 6, rng = Math.random } = {}) {
  const check = validateDiceConfig(count, sides);
  if (!check.valid) {
    return { valid: false, error: check.error };
  }

  const rolls = [];
  for (let i = 0; i < check.count; i++) {
    rolls.push(Math.floor(rng() * check.sides) + 1);
  }

  const total = rolls.reduce((sum, r) => sum + r, 0);
  const maxPossible = check.count * check.sides;

  return {
    valid: true,
    count: check.count,
    sides: check.sides,
    rolls,
    total,
    maxPossible,
    hitMax: total === maxPossible,
  };
}
