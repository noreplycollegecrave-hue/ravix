// ============================================================
// RAVIX — Formatters
// ============================================================

/**
 * Formats milliseconds into a compact human-readable duration.
 */
export function formatDuration(ms) {
  const safeMs = Math.max(0, Math.floor(ms));
  const seconds = Math.floor(safeMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`;
  if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

/**
 * Formats uptime seconds into a human-readable string.
 */
export function formatUptime(uptimeSeconds) {
  return formatDuration(uptimeSeconds * 1000);
}

/**
 * Formats remaining cooldown milliseconds cleanly (e.g. "2.4s", "1m 12s").
 */
export function formatCooldown(ms) {
  const safeMs = Math.max(0, ms);
  if (safeMs < 60_000) {
    return `${(safeMs / 1000).toFixed(1)}s`;
  }
  return formatDuration(safeMs);
}

/**
 * Formats a Date or unix ms timestamp as a Discord timestamp tag.
 */
export function discordTimestamp(dateOrMs, style = 'R') {
  const ms = dateOrMs instanceof Date ? dateOrMs.getTime() : Number(dateOrMs);
  const seconds = Math.floor(ms / 1000);
  return `<t:${seconds}:${style}>`;
}

/**
 * Formats a list of role mentions safely under Discord's field character limit.
 */
export function formatRoleList(roles, maxLength = 900) {
  if (!roles || roles.length === 0) return 'None';

  const mentions = [];
  let currentLength = 0;

  for (const role of roles) {
    const token = `<@&${role.id}>`;
    if (currentLength + token.length + 2 > maxLength) {
      const remaining = roles.length - mentions.length;
      mentions.push(`*+${remaining} more*`);
      break;
    }
    mentions.push(token);
    currentLength += token.length + 2;
  }

  return mentions.join(', ');
}
