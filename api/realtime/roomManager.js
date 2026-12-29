// ============================================================
// RAVIX — Server-Side Guild & User Room Manager
// ============================================================

const SNOWFLAKE_REGEX = /^\d{17,20}$/;

/**
 * Validates a Discord snowflake and builds a server-authoritative guild room name.
 * Never accepts arbitrary client-supplied room names.
 */
export function buildGuildRoom(guildId) {
  if (typeof guildId !== 'string' || !SNOWFLAKE_REGEX.test(guildId)) {
    throw new Error('Invalid guild ID for room subscription.');
  }
  return `guild:${guildId}`;
}

export function buildUserRoom(userId) {
  if (typeof userId !== 'string' || !SNOWFLAKE_REGEX.test(userId)) {
    throw new Error('Invalid user ID for room subscription.');
  }
  return `user:${userId}`;
}

/**
 * Rejects any room name not strictly matching `guild:<snowflake>` or `user:<snowflake>`.
 */
export function isSafeRoomName(roomName) {
  if (typeof roomName !== 'string') return false;
  return /^(guild|user):\d{17,20}$/.test(roomName);
}
