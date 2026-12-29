// ============================================================
// RAVIX — Anti-Raid Join Burst Detection Service
// ============================================================

const MAX_TRACKED_GUILDS = 500;
const joinTracker = new Map(); // guildId -> [{ userId, joinedAt }]

/**
 * Evaluates a member join event against anti-raid burst & account age rules.
 * Never permanently bans users automatically.
 */
export function evaluateMemberJoin({
  guildId,
  userId,
  accountCreatedAt,
  config = {},
  now = Date.now(),
}) {
  const {
    enabled = false,
    joinThreshold = 8,
    windowMs = 10_000,
    minAccountAgeHours = 24,
  } = config;

  if (!enabled) {
    return { raidDetected: false, suspiciousAccount: false, recentJoins: 0 };
  }

  // Track bounded join history per guild
  if (!joinTracker.has(guildId) && joinTracker.size >= MAX_TRACKED_GUILDS) {
    const oldest = joinTracker.keys().next().value;
    joinTracker.delete(oldest);
  }

  const list = (joinTracker.get(guildId) || []).filter((j) => now - j.joinedAt < windowMs);
  list.push({ userId, joinedAt: now });
  joinTracker.set(guildId, list);

  const ageMs = accountCreatedAt ? now - new Date(accountCreatedAt).getTime() : Infinity;
  const suspiciousAccount = minAccountAgeHours > 0 && ageMs < minAccountAgeHours * 3_600_000;
  const raidDetected = list.length >= joinThreshold;

  return {
    raidDetected,
    suspiciousAccount,
    recentJoins: list.length,
    recommendedAction: raidDetected ? 'alert_and_lockdown' : suspiciousAccount ? 'alert' : 'none',
  };
}

export function resetJoinTracker(guildId = null) {
  if (guildId) joinTracker.delete(guildId);
  else joinTracker.clear();
}
