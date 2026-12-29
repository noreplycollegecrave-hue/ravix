// ============================================================
// RAVIX — Pure & Auditable AutoMod Evaluation Engine (Phase 3)
// ============================================================

const URL_REGEX = /https?:\/\/[^\s<>()]+/gi;
const INVITE_REGEX = /(discord\.(gg|io|me|li)|discordapp\.com\/invite|discord\.com\/invite)\/[a-zA-Z0-9-]+/i;
const EMOJI_REGEX = /(\p{Extended_Pictographic}|<a?:\w+:\d+>)/gu;

/**
 * Pure function: evaluates message content against an AutomodConfig object.
 * Returns { flagged: boolean, rule?: string, action?: string, detail?: string }.
 */
export function evaluateMessageContent({
  content = '',
  channelId = null,
  roleIds = [],
  userMentionCount = 0,
  roleMentionCount = 0,
  mentionsEveryone = false,
  isAdmin = false,
  isBot = false,
  config = {},
}) {
  if (isBot || isAdmin || !config?.enabled) {
    return { flagged: false };
  }

  if (channelId && config.exemptChannels?.includes(channelId)) {
    return { flagged: false };
  }
  if (roleIds.some((r) => config.exemptRoles?.includes(r))) {
    return { flagged: false };
  }

  const text = String(content);
  const lower = text.toLowerCase();

  // 1. Word filter
  if (config.wordFilter?.enabled && Array.isArray(config.wordFilter.words) && config.wordFilter.words.length > 0) {
    const hit = config.wordFilter.words.find((w) => w && lower.includes(String(w).toLowerCase()));
    if (hit) {
      return {
        flagged: true,
        rule: 'word_filter',
        action: config.wordFilter.action || 'delete',
        detail: 'Blocked word detected',
      };
    }
  }

  // 2. Link & invite filter
  if (config.linkFilter?.enabled) {
    if (config.linkFilter.blockInvites !== false && INVITE_REGEX.test(text)) {
      return {
        flagged: true,
        rule: 'invite_filter',
        action: config.linkFilter.action || 'delete',
        detail: 'Discord invite link detected',
      };
    }

    const urls = text.match(URL_REGEX) || [];
    const allowed = (config.linkFilter.allowedDomains || []).map((d) => d.toLowerCase());
    const blocked = (config.linkFilter.blockedDomains || []).map((d) => d.toLowerCase());

    for (const rawUrl of urls) {
      try {
        const hostname = new URL(rawUrl).hostname.toLowerCase();
        const isAllowed = allowed.some((d) => hostname === d || hostname.endsWith(`.${d}`));
        const isBlocked = blocked.some((d) => hostname === d || hostname.endsWith(`.${d}`));
        if (isBlocked && !isAllowed) {
          return {
            flagged: true,
            rule: 'link_filter',
            action: config.linkFilter.action || 'delete',
            detail: `Blocked domain: ${hostname}`,
          };
        }
      } catch {
        // ignore malformed URL
      }
    }
  }

  // 3. Mention filter
  if (config.mentionFilter?.enabled) {
    if (config.mentionFilter.blockEveryone && mentionsEveryone) {
      return {
        flagged: true,
        rule: 'mention_everyone',
        action: config.mentionFilter.action || 'delete',
        detail: 'Unauthorized @everyone/@here mention',
      };
    }
    if (userMentionCount > (config.mentionFilter.maxUserMentions ?? 5)) {
      return {
        flagged: true,
        rule: 'mention_spam_users',
        action: config.mentionFilter.action || 'delete',
        detail: `${userMentionCount} user mentions`,
      };
    }
    if (roleMentionCount > (config.mentionFilter.maxRoleMentions ?? 3)) {
      return {
        flagged: true,
        rule: 'mention_spam_roles',
        action: config.mentionFilter.action || 'delete',
        detail: `${roleMentionCount} role mentions`,
      };
    }
  }

  // 4. Caps filter
  if (config.capsFilter?.enabled) {
    const letters = text.replace(/[^a-zA-Z]/g, '');
    const minLen = config.capsFilter.minLength ?? 10;
    const threshold = config.capsFilter.thresholdPercent ?? 75;
    if (letters.length >= minLen) {
      const upper = letters.replace(/[^A-Z]/g, '').length;
      const pct = (upper / letters.length) * 100;
      if (pct >= threshold) {
        return {
          flagged: true,
          rule: 'caps_filter',
          action: config.capsFilter.action || 'delete',
          detail: `${pct.toFixed(0)}% uppercase`,
        };
      }
    }
  }

  // 5. Excessive emoji check
  if (config.antiSpam?.enabled && config.antiSpam.maxEmojis) {
    const emojiMatches = text.match(EMOJI_REGEX) || [];
    if (emojiMatches.length > config.antiSpam.maxEmojis) {
      return {
        flagged: true,
        rule: 'emoji_spam',
        action: config.antiSpam.action || 'delete',
        detail: `${emojiMatches.length} emojis`,
      };
    }
  }

  return { flagged: false };
}
