// ============================================================
// RAVIX — Privacy-Aware Server Audit Logging Service
// ============================================================

import ActivityLog from '../../../database/models/ActivityLog.js';
import GuildSettings from '../../../database/models/GuildSettings.js';
import { baseEmbed } from '../../utils/embeds.js';
import { COLORS } from '../../../shared/constants/colors.js';
import logger from '../../utils/logger.js';

/**
 * Persists an audit log entry and optionally posts an embed to the configured log channel.
 * Never logs secrets, tokens, or passwords.
 */
export async function recordAuditLog({
  guild = null,
  guildId,
  type,
  userId = null,
  username = null,
  targetId = null,
  targetName = null,
  channelId = null,
  title = null,
  description = '',
  metadata = {},
  color = COLORS.INFO,
}) {
  try {
    await ActivityLog.create({
      guildId,
      type,
      userId,
      username,
      targetId,
      targetName,
      channelId,
      description: String(description).slice(0, 1000),
      metadata,
    });
  } catch (err) {
    logger.debug({ guildId, type, err: err.message }, 'Failed to persist activity log');
  }

  if (!guild) return;

  try {
    const settings = await GuildSettings.findOne({ guildId }).select('logChannel loggingEnabled').lean();
    if (!settings?.loggingEnabled || !settings?.logChannel) return;

    const logChannel = guild.channels.cache.get(settings.logChannel);
    if (!logChannel?.isTextBased?.()) return;

    const embed = baseEmbed(color)
      .setTitle(title || `📋 ${type.replace(/_/g, ' ').toUpperCase()}`)
      .setDescription(String(description).slice(0, 2000));

    if (userId) embed.addFields({ name: 'Actor', value: `<@${userId}>`, inline: true });
    if (targetId) embed.addFields({ name: 'Target', value: `<@${targetId}>`, inline: true });

    await logChannel.send({ embeds: [embed] }).catch(() => {});
  } catch (err) {
    logger.debug({ guildId, type, err: err.message }, 'Failed to send audit log embed');
  }
}
