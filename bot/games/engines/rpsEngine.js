// ============================================================
// RAVIX — Rock Paper Scissors Engine (Pure Logic)
// ============================================================

export const RPS_CHOICES = Object.freeze(['rock', 'paper', 'scissors']);

export const RPS_EMOJIS = Object.freeze({
  rock: '🪨',
  paper: '📄',
  scissors: '✂️',
});

const OUTCOMES = Object.freeze({
  rock: { rock: 'draw', paper: 'loss', scissors: 'win' },
  paper: { rock: 'win', paper: 'draw', scissors: 'loss' },
  scissors: { rock: 'loss', paper: 'win', scissors: 'draw' },
});

export function isValidRpsChoice(choice) {
  return RPS_CHOICES.includes(String(choice).toLowerCase());
}

export function getRandomRpsChoice(rng = Math.random) {
  const idx = Math.floor(rng() * RPS_CHOICES.length);
  return RPS_CHOICES[idx];
}

/**
 * Resolves an RPS match from player 1's perspective.
 * Returns { valid, p1Result, p2Result, winnerSlot }.
 */
export function resolveRps(p1Choice, p2Choice) {
  const c1 = String(p1Choice).toLowerCase();
  const c2 = String(p2Choice).toLowerCase();

  if (!isValidRpsChoice(c1) || !isValidRpsChoice(c2)) {
    return { valid: false, error: 'Invalid RPS choice. Must be rock, paper, or scissors.' };
  }

  const p1Result = OUTCOMES[c1][c2];
  const p2Result = p1Result === 'win' ? 'loss' : p1Result === 'loss' ? 'win' : 'draw';
  const winnerSlot = p1Result === 'win' ? 1 : p1Result === 'loss' ? 2 : 0;

  return { valid: true, p1Choice: c1, p2Choice: c2, p1Result, p2Result, winnerSlot };
}
