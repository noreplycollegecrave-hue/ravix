// ============================================================
// RAVIX Arena — Elo Rating & Rank Tier Engine (Pure Logic)
// ============================================================

export const RANK_TIERS = Object.freeze([
  { name: 'Champion', min: 2200 },
  { name: 'Master', min: 1900 },
  { name: 'Diamond', min: 1600 },
  { name: 'Platinum', min: 1350 },
  { name: 'Gold', min: 1150 },
  { name: 'Silver', min: 950 },
  { name: 'Bronze', min: 0 },
]);

export function getRankTier(rating) {
  const safe = Number(rating) || 0;
  return RANK_TIERS.find((t) => safe >= t.min)?.name ?? 'Bronze';
}

/**
 * Calculates updated Elo ratings for two players after a verified match.
 * outcome: 1 = player A win, 0.5 = draw, 0 = player B win.
 */
export function calculateEloUpdate({
  ratingA,
  ratingB,
  outcome,
  kFactor = 32,
  floor = 100,
}) {
  if (![0, 0.5, 1].includes(outcome)) {
    throw new Error('Outcome must be 0, 0.5, or 1.');
  }

  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const expectedB = 1 - expectedA;

  const deltaA = Math.round(kFactor * (outcome - expectedA));
  const deltaB = Math.round(kFactor * ((1 - outcome) - expectedB));

  const nextA = Math.max(floor, ratingA + deltaA);
  const nextB = Math.max(floor, ratingB + deltaB);

  return {
    ratingA: nextA,
    ratingB: nextB,
    deltaA: nextA - ratingA,
    deltaB: nextB - ratingB,
    tierA: getRankTier(nextA),
    tierB: getRankTier(nextB),
  };
}
