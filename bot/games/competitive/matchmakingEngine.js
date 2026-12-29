// ============================================================
// RAVIX Arena — Rating-Based Matchmaking Engine (Pure Logic)
// ============================================================

/**
 * Attempts to pair two compatible queued players within expanding rating window.
 * Never pairs a player with themselves or different game types.
 */
export function findBestMatch(queue, { baseMaxDiff = 150, expandPerMinute = 50, now = Date.now() } = {}) {
  if (!Array.isArray(queue) || queue.length < 2) return null;

  for (let i = 0; i < queue.length; i++) {
    const a = queue[i];
    const waitMinA = Math.max(0, (now - a.joinedAt) / 60_000);
    const maxDiffA = baseMaxDiff + waitMinA * expandPerMinute;

    for (let j = i + 1; j < queue.length; j++) {
      const b = queue[j];
      if (a.userId === b.userId) continue;
      if (a.gameType !== b.gameType) continue;
      if (a.guildId && b.guildId && a.guildId !== b.guildId) continue;

      const waitMinB = Math.max(0, (now - b.joinedAt) / 60_000);
      const allowedDiff = Math.max(maxDiffA, baseMaxDiff + waitMinB * expandPerMinute);
      const diff = Math.abs((a.rating ?? 1000) - (b.rating ?? 1000));

      if (diff <= allowedDiff) {
        return { player1: a, player2: b, ratingDiff: diff };
      }
    }
  }

  return null;
}

export function canJoinQueue(queue, userId) {
  return !queue.some((entry) => entry.userId === userId);
}
