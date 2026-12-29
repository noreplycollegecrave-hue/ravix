// ============================================================
// RAVIX Arena — Tournament Bracket Generator (Pure Logic)
// ============================================================

/**
 * Generates Round 1 pairings for single-elimination (with automatic BYEs).
 */
export function generateSingleEliminationBracket(participants) {
  if (!Array.isArray(participants) || participants.length < 2) {
    throw new Error('At least 2 participants are required to generate a bracket.');
  }

  const uniqueIds = new Set(participants.map((p) => p.userId));
  if (uniqueIds.size !== participants.length) {
    throw new Error('Duplicate participants detected.');
  }

  const size = Math.pow(2, Math.ceil(Math.log2(participants.length)));
  const seeded = [...participants];
  while (seeded.length < size) {
    seeded.push({ userId: null, username: 'BYE', isBye: true });
  }

  const round1 = [];
  for (let i = 0; i < seeded.length; i += 2) {
    const p1 = seeded[i];
    const p2 = seeded[i + 1];
    round1.push({
      matchId: `R1-M${i / 2 + 1}`,
      round: 1,
      player1: p1,
      player2: p2,
      winnerId: p2.isBye ? p1.userId : p1.isBye ? p2.userId : null,
      status: p1.isBye || p2.isBye ? 'completed' : 'pending',
    });
  }

  return [{ round: 1, matches: round1 }];
}

/**
 * Generates all unique pairings for a round-robin tournament.
 */
export function generateRoundRobinSchedule(participants) {
  if (!Array.isArray(participants) || participants.length < 2) {
    throw new Error('At least 2 participants are required for round robin.');
  }

  const matches = [];
  let idx = 1;
  for (let i = 0; i < participants.length; i++) {
    for (let j = i + 1; j < participants.length; j++) {
      matches.push({
        matchId: `RR-M${idx++}`,
        round: 1,
        player1: participants[i],
        player2: participants[j],
        winnerId: null,
        status: 'pending',
      });
    }
  }
  return matches;
}
