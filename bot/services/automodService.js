import { PermissionsBitField } from 'discord.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import logger from '../utils/logger.js';

// In-memory tracking maps
const spamTracker = new Map();    // userId+guildId -> [timestamps]
const duplicateTracker = new Map(); // userId+guildId -> { content, timestamps }

/**
 * Runs all enabled automod checks on a message.
 * Returns true if the message was deleted.
 */
export async function automodCheck(message, automodSettings) {
  if (!automodSettings.enabled) return false;
  if (!message.guild) return false;

  const { guild, member, author } = message;

  // Bot check
  if (author.bot) return false;

  // Exempt roles check
  if (automodSettings.exemptRoles?.length > 0) {
    const hasExemptRole = member?.roles.cache.some((r) =>
      automodSettings.exemptRoles.includes(r.id)
    );
    if (hasExemptRole) return false;
  }

  // Exempt channels check
  if (automodSettings.exemptChannels?.includes(message.channel.id)) return false;

  // Administrators are exempt
  if (member?.permissions.has(PermissionsBitField.Flags.Administrator)) return false;

  // Run checks in order of severity
  if (await checkBannedWords(message, automodSettings)) return true;
  if (await checkAntiSpam(message, automodSettings)) return true;
  if (await checkAntiLinks(message, automodSettings)) return true;
  if (await checkAntiInvites(message, automodSettings)) return true;
  if (await checkCapsFilter(message, automodSettings)) return true;
  if (await checkMentionSpam(message, automodSettings)) return true;
  if (await checkDuplicates(message, automodSettings)) return true;

  return false;
}

async function checkBannedWords(message, settings) {
  if (!settings.bannedWords?.length) return false;

  const content = message.content.toLowerCase();
  const matched = settings.bannedWords.find((word) => content.includes(word.toLowerCase()));

  if (matched) {
    await safeDelete(message, 'Banned word detected');
    await logAutomod(message, 'banned_word', `Matched banned word`);
    return true;
  }
  return false;
}

async function checkAntiSpam(message, settings) {
  if (!settings.antiSpam?.enabled) return false;

  const { maxMessages = 5, windowMs = 5000, action = 'delete' } = settings.antiSpam;
  const key = `${message.author.id}-${message.guild.id}`;
  const now = Date.now();

  if (!spamTracker.has(key)) spamTracker.set(key, []);
  const timestamps = spamTracker.get(key);

  // Remove old timestamps outside window
  const recent = timestamps.filter((t) => now - t < windowMs);
  recent.push(now);
  spamTracker.set(key, recent);

  if (recent.length >= maxMessages) {
    spamTracker.delete(key);
    await safeDelete(message, 'Spam detected');
    await logAutomod(message, 'spam', `${recent.length} messages in ${windowMs}ms`);

    if (action === 'timeout') {
      await applyAction(message, 'timeout', 5 * 60 * 1000);
    } else if (action === 'warn') {
      await message.channel.send({
        content: `⚠️ <@${message.author.id}>, please slow down!`,
      }).then((m) => setTimeout(() => m.delete().catch(() => {}), 5000));
    }
    return true;
  }
  return false;
}

async function checkAntiLinks(message, settings) {
  if (!settings.antiLinks?.enabled) return false;

  const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/gi;
  const urls = message.content.match(urlRegex);
  if (!urls) return false;

  const allowedDomains = settings.antiLinks.allowedDomains || [];
  const hasBlockedLink = urls.some((url) => {
    try {
      const hostname = new URL(url).hostname;
      return !allowedDomains.some((domain) => hostname.endsWith(domain));
    } catch {
      return true;
    }
  });

  if (hasBlockedLink) {
    await safeDelete(message, 'Link not allowed');
    await logAutomod(message, 'anti_link', 'Link detected');
    return true;
  }
  return false;
}

async function checkAntiInvites(message, settings) {
  if (!settings.antiInvites?.enabled) return false;

  const inviteRegex = /(discord\.(gg|io|me|li)|discordapp\.com\/invite)\/[a-zA-Z0-9]+/i;
  if (inviteRegex.test(message.content)) {
    await safeDelete(message, 'Discord invite link');
    await logAutomod(message, 'anti_invite', 'Discord invite detected');
    return true;
  }
  return false;
}

async function checkCapsFilter(message, settings) {
  if (!settings.capsFilter?.enabled) return false;

  const { threshold = 70, minLength = 10 } = settings.capsFilter;
  const content = message.content.replace(/[^a-zA-Z]/g, '');
  if (content.length < minLength) return false;

  const capsCount = content.replace(/[^A-Z]/g, '').length;
  const capsPercent = (capsCount / content.length) * 100;

  if (capsPercent >= threshold) {
    await safeDelete(message, 'Excessive caps');
    await logAutomod(message, 'caps_filter', `${capsPercent.toFixed(0)}% caps`);
    return true;
  }
  return false;
}

async function checkMentionSpam(message, settings) {
  if (!settings.mentionSpam?.enabled) return false;

  const { maxMentions = 5 } = settings.mentionSpam;
  const totalMentions = message.mentions.users.size + message.mentions.roles.size;

  if (totalMentions >= maxMentions) {
    await safeDelete(message, 'Mention spam');
    await logAutomod(message, 'mention_spam', `${totalMentions} mentions`);
    return true;
  }
  return false;
}

async function checkDuplicates(message, settings) {
  if (!message.content.trim()) return false;

  const key = `${message.author.id}-${message.guild.id}`;
  const now = Date.now();
  const windowMs = 10_000;

  const existing = duplicateTracker.get(key);
  if (existing && existing.content === message.content) {
    const recent = existing.timestamps.filter((t) => now - t < windowMs);
    recent.push(now);
    duplicateTracker.set(key, { content: message.content, timestamps: recent });

    if (recent.length >= 3) {
      duplicateTracker.delete(key);
      await safeDelete(message, 'Duplicate messages');
      await logAutomod(message, 'duplicate', 'Repeated message');
      return true;
    }
  } else {
    duplicateTracker.set(key, { content: message.content, timestamps: [now] });
  }
  return false;
}

async function safeDelete(message, reason) {
  try {
    if (message.deletable) await message.delete();
  } catch (err) {
    logger.debug(`Could not delete message: ${err.message}`);
  }
}

async function applyAction(message, action, duration) {
  try {
    if (action === 'timeout' && message.member?.moderatable) {
      await message.member.timeout(duration, 'AutoMod: Spam detection');
    }
  } catch (err) {
    logger.debug(`AutoMod action failed: ${err.message}`);
  }
}

async function logAutomod(message, type, detail) {
  try {
    await ActivityLog.create({
      guildId: message.guild.id,
      type: 'bot_command',
      userId: message.author.id,
      username: message.author.username,
      channelId: message.channel.id,
      description: `AutoMod [${type}]: ${detail}`,
      metadata: { automod: true, type, messageId: message.id },
    });
  } catch (err) {
    logger.debug(`AutoMod log failed: ${err.message}`);
  }
}
