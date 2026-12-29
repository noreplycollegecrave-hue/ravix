import { describe, it, expect } from 'vitest';
import { validateTurn, getNextTurnPlayer } from '../../bot/games/managers/turnManager.js';
import { canInteractWithSession, validatePositiveAmount } from '../../bot/games/utils/gameValidation.js';
import { xpRequiredForNextLevel, calculateLevelFromTotalXp } from '../../bot/games/services/xpService.js';
import { meetsRequirement } from '../../bot/games/services/achievementService.js';
import { ACHIEVEMENT_DEFINITIONS } from '../../bot/games/utils/gameConstants.js';
import { loadCommands } from '../../bot/core/commandLoader.js';
import { createMockClient } from '../mocks/discord.js';

describe('Phase 2 Systems (Turns, XP, Validation, Achievements, Command Registry)', () => {
  it('validates session participation, expiration, and turns', () => {
    const activeSession = {
      status: 'active',
      currentTurn: 'u1',
      players: [{ userId: 'u1' }, { userId: 'u2' }],
      expiresAt: new Date(Date.now() + 60_000),
    };

    expect(canInteractWithSession(activeSession, 'u1').allowed).toBe(true);
    expect(canInteractWithSession(activeSession, 'intruder').allowed).toBe(false);
    expect(validateTurn(activeSession, 'u1').allowed).toBe(true);
    expect(validateTurn(activeSession, 'u2').allowed).toBe(false);
    expect(getNextTurnPlayer(activeSession.players, 'u1')).toBe('u2');

    const expired = { ...activeSession, expiresAt: new Date(Date.now() - 1000) };
    expect(canInteractWithSession(expired, 'u1').allowed).toBe(false);
  });

  it('calculates quadratic XP progression accurately across multiple levels', () => {
    expect(xpRequiredForNextLevel(0)).toBe(100);
    expect(xpRequiredForNextLevel(1)).toBe(100);
    expect(xpRequiredForNextLevel(2)).toBe(400);
    expect(xpRequiredForNextLevel(3)).toBe(900);

    // 100 (L0->1) + 100 (L1->2) + 400 (L2->3) = 600 XP reaches Level 3
    expect(calculateLevelFromTotalXp(600)).toMatchObject({ level: 3, xpIntoLevel: 0, xpForNextLevel: 900 });
    expect(calculateLevelFromTotalXp(650)).toMatchObject({ level: 3, xpIntoLevel: 50, xpForNextLevel: 900 });
  });

  it('validates positive economy amounts safely', () => {
    expect(validatePositiveAmount(50)).toEqual({ valid: true, value: 50 });
    expect(validatePositiveAmount(0).valid).toBe(false);
    expect(validatePositiveAmount(-10).valid).toBe(false);
    expect(validatePositiveAmount(12.5).valid).toBe(false);
    expect(validatePositiveAmount(99_999_999).valid).toBe(false);
  });

  it('evaluates all 9 Phase 2 achievement unlock conditions', () => {
    const maxedPlayer = {
      gamesWon: 30,
      gamesPlayed: 120,
      level: 26,
      coins: 12_000,
      dailyChallengesCompleted: 7,
      gameStats: {
        quiz: { correctAnswers: 55 },
        tictactoe: { won: 25 },
        dice: { maxRollHit: true },
      },
    };

    expect(ACHIEVEMENT_DEFINITIONS).toHaveLength(9);
    for (const def of ACHIEVEMENT_DEFINITIONS) {
      expect(meetsRequirement(def, maxedPlayer)).toBe(true);
    }

    const freshPlayer = { gamesWon: 0, gamesPlayed: 0, level: 0, coins: 100, gameStats: {} };
    for (const def of ACHIEVEMENT_DEFINITIONS) {
      expect(meetsRequirement(def, freshPlayer)).toBe(false);
    }
  });

  it('loads the entire RAVIX command directory with zero duplicates and zero invalid modules', async () => {
    const client = createMockClient();
    const result = await loadCommands(client);

    expect(result.duplicates).toHaveLength(0);
    expect(result.rejected).toHaveLength(0);
    expect(result.loaded.length).toBeGreaterThanOrEqual(40);
  });
});
