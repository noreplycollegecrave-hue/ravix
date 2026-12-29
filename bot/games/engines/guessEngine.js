// ============================================================
// RAVIX — Number Guessing Engine (Pure Logic)
// ============================================================

export const GUESS_DIFFICULTIES = Object.freeze({
  easy: { min: 1, max: 50, maxAttempts: 7, multiplier: 1 },
  medium: { min: 1, max: 100, maxAttempts: 7, multiplier: 1.5 },
  hard: { min: 1, max: 500, maxAttempts: 9, multiplier: 2.5 },
});

export function createGuessGame(difficulty = 'medium', rng = Math.random) {
  const cfg = GUESS_DIFFICULTIES[difficulty] ?? GUESS_DIFFICULTIES.medium;
  const secretNumber = Math.floor(rng() * (cfg.max - cfg.min + 1)) + cfg.min;
  return {
    difficulty: GUESS_DIFFICULTIES[difficulty] ? difficulty : 'medium',
    min: cfg.min,
    max: cfg.max,
    maxAttempts: cfg.maxAttempts,
    multiplier: cfg.multiplier,
    attemptsUsed: 0,
    secretNumber,
    status: 'active',
    won: false,
    score: 0,
  };
}

export function evaluateGuess(gameState, guessValue) {
  if (!gameState || gameState.status !== 'active') {
    return { valid: false, error: 'This guessing game is no longer active.' };
  }

  const guess = Number(guessValue);
  if (!Number.isInteger(guess) || guess < gameState.min || guess > gameState.max) {
    return {
      valid: false,
      error: `Please enter a whole number between ${gameState.min} and ${gameState.max}.`,
    };
  }

  const attemptsUsed = gameState.attemptsUsed + 1;
  const remaining = gameState.maxAttempts - attemptsUsed;

  if (guess === gameState.secretNumber) {
    const score = Math.round((remaining + 1) * 20 * gameState.multiplier);
    return {
      valid: true,
      hint: 'correct',
      won: true,
      status: 'completed',
      attemptsUsed,
      remaining,
      score,
      secretNumber: gameState.secretNumber,
    };
  }

  if (remaining <= 0) {
    return {
      valid: true,
      hint: guess < gameState.secretNumber ? 'higher' : 'lower',
      won: false,
      status: 'completed',
      attemptsUsed,
      remaining: 0,
      score: 0,
      secretNumber: gameState.secretNumber,
    };
  }

  return {
    valid: true,
    hint: guess < gameState.secretNumber ? 'higher' : 'lower',
    won: false,
    status: 'active',
    attemptsUsed,
    remaining,
    score: 0,
  };
}
