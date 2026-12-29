// ============================================================
// RAVIX — Reusable Embed Design System
// ============================================================

import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../../shared/constants/colors.js';
import { formatDuration } from './formatters.js';

export const BRAND_FOOTER = 'RAVIX • Play Together. Level Up Together.';
export const BRAND_AUTHOR = 'RAVIX';

/**
 * Creates a standardized base RAVIX embed.
 */
export function baseEmbed(color = COLORS.INFO) {
  return new EmbedBuilder()
    .setColor(color)
    .setFooter({ text: BRAND_FOOTER })
    .setTimestamp();
}

/**
 * Success embed (Electric Cyan #22D3EE).
 */
export function successEmbed(title, description) {
  const embed = baseEmbed(COLORS.SUCCESS).setTitle(`✅ ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Informational embed (Primary Purple #8B5CF6).
 */
export function infoEmbed(title, description) {
  const embed = baseEmbed(COLORS.INFO).setTitle(`🦊 ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Warning embed (Cute Pink #F472B6).
 */
export function warnEmbed(title, description) {
  const embed = baseEmbed(COLORS.WARNING).setTitle(`⚠️ ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Error embed (Red #EF4444).
 */
export function errorEmbed(title, description) {
  const embed = baseEmbed(COLORS.ERROR).setTitle(`❌ ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Gaming embed (Primary Purple #8B5CF6).
 */
export function gameEmbed(title, description) {
  const embed = baseEmbed(COLORS.PRIMARY).setTitle(`🎮 ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Economy embed (Cute Pink #F472B6).
 */
export function economyEmbed(title, description) {
  const embed = baseEmbed(COLORS.PINK).setTitle(`💰 ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Moderation embed (for future moderation modules).
 */
export function modEmbed(action, target, moderator, reason, duration = null) {
  const embed = baseEmbed(COLORS.WARNING)
    .setTitle(`🔨 Moderation Action: ${action}`)
    .addFields(
      { name: 'Target', value: `<@${target.id}> (${target.tag})`, inline: true },
      { name: 'Moderator', value: `<@${moderator.id}>`, inline: true },
      { name: 'Reason', value: reason || 'No reason provided', inline: false }
    );

  if (duration) {
    embed.addFields({ name: 'Duration', value: formatDuration(duration), inline: true });
  }

  return embed;
}

/**
 * Level-up embed (Neon Lavender #C4B5FD).
 */
export function levelUpEmbed(user, newLevel, xp) {
  return baseEmbed(COLORS.LAVENDER)
    .setTitle('⬆️ Level Up!')
    .setDescription(`Congratulations ${user}! You've reached **Level ${newLevel}**! 🎉`)
    .addFields(
      { name: 'Total XP', value: xp.toLocaleString(), inline: true },
      { name: 'New Level', value: `${newLevel}`, inline: true }
    )
    .setThumbnail(user.displayAvatarURL({ size: 256 }));
}

export { formatDuration };
