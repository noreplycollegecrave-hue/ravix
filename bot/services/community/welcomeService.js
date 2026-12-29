// ============================================================
// RAVIX — Welcome & Goodbye Message Formatting Service
// ============================================================

const MAX_MESSAGE_LENGTH = 2000;

/**
 * Replaces supported template variables safely and enforces Discord's message length cap.
 * Variables: {user}, {username}, {server}, {memberCount}, {userId}
 */
export function formatWelcomeMessage(template, { userId, username, serverName, memberCount }) {
  const safeTemplate = String(template || 'Welcome to **{server}**, {user}! 🎮');
  const rendered = safeTemplate
    .replaceAll('{user}', `<@${userId}>`)
    .replaceAll('{username}', String(username ?? 'Member'))
    .replaceAll('{server}', String(serverName ?? 'Server'))
    .replaceAll('{memberCount}', String(memberCount ?? 0))
    .replaceAll('{count}', String(memberCount ?? 0))
    .replaceAll('{userId}', String(userId ?? ''));

  return rendered.slice(0, MAX_MESSAGE_LENGTH);
}

/**
 * Allowed mentions config preventing accidental @everyone/@here/role pings.
 */
export function safeWelcomeAllowedMentions(userId) {
  return {
    parse: [],
    users: userId ? [userId] : [],
  };
}
