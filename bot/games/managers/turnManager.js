// ============================================================
// RAVIX — Turn Manager
// ============================================================

export function validateTurn(session, userId) {
  if (!session || session.status !== 'active') {
    return { allowed: false, reason: 'This match is not currently active.' };
  }
  if (!session.currentTurn) {
    return { allowed: false, reason: 'This match does not have an active turn.' };
  }
  if (session.currentTurn !== userId) {
    return { allowed: false, reason: 'It is not your turn!' };
  }
  return { allowed: true };
}

export function getNextTurnPlayer(players, currentUserId) {
  if (!Array.isArray(players) || players.length === 0) return null;
  const idx = players.findIndex((p) => p.userId === currentUserId);
  if (idx === -1) return players[0].userId;
  return players[(idx + 1) % players.length].userId;
}
