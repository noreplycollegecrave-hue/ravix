// ============================================================
// RAVIX — Reusable Cyber Fox Embed Design System
// ============================================================

import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../../shared/constants/colors.js';
import { EMOJIS } from '../../shared/constants/emojis.js';
import { formatDuration } from './formatters.js';

export const BOT_CREATOR_ID = '1193141979375210546';
export const BOT_CREATOR_SERVER = 'https://discord.gg/7fVgDJy2FU';
export const BRAND_FOOTER = 'RAVIX • Play Together. Level Up Together.';
export const BRAND_AUTHOR = 'RAVIX';
// Compact mobile-safe divider centered with RAVIX's glowing purple sparkle emoji
export const BRAND_DIVIDER = `━━━━━━━━ ${EMOJIS.SPARKLES} ━━━━━━━━`;
// Clickable creator mention + owner server link (Discord does NOT render <@id> or links inside footer.text)
export const CREATOR_CREDIT = `-# ${EMOJIS.FOX} Crafted by <@${BOT_CREATOR_ID}> • [Owner's Server](${BOT_CREATOR_SERVER})`;

/**
 * Helper to add a clean Cyber Fox author header when a client user is available.
 */
export function withBrandAuthor(embed, label = BRAND_AUTHOR, iconURL = null) {
  const payload = iconURL ? { name: label, iconURL } : { name: label };
  return embed.setAuthor(payload);
}

/**
 * Appends a subtle clickable creator mention above the embed footer.
 */
export function withCreatorCredit(embed) {
  return embed.addFields({ name: '\u200b', value: CREATOR_CREDIT, inline: false });
}

/**
 * Creates a standardized base RAVIX embed with unified branding & creator credit.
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
  const embed = withBrandAuthor(baseEmbed(COLORS.SUCCESS), 'RAVIX • SUCCESS')
    .setTitle(`${EMOJIS.SUCCESS} ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Informational embed (Primary Purple #8B5CF6).
 */
export function infoEmbed(title, description) {
  const embed = withBrandAuthor(baseEmbed(COLORS.INFO), 'RAVIX • INFO')
    .setTitle(`${EMOJIS.FOX} ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Warning embed (Cute Pink #F472B6).
 */
export function warnEmbed(title, description) {
  const embed = withBrandAuthor(baseEmbed(COLORS.WARNING), 'RAVIX • NOTICE')
    .setTitle(`${EMOJIS.WARNING} ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Error embed (Red #EF4444).
 */
export function errorEmbed(title, description) {
  const embed = withBrandAuthor(baseEmbed(COLORS.ERROR), 'RAVIX • ERROR')
    .setTitle(`${EMOJIS.ERROR} ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Gaming embed (Primary Purple #8B5CF6).
 */
export function gameEmbed(title, description) {
  const embed = withBrandAuthor(baseEmbed(COLORS.PRIMARY), 'RAVIX • GAMING')
    .setTitle(`${EMOJIS.GAME} ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Economy embed (Cute Pink #F472B6).
 */
export function economyEmbed(title, description) {
  const embed = withBrandAuthor(baseEmbed(COLORS.PINK), 'RAVIX • ECONOMY')
    .setTitle(`${EMOJIS.GEM} ${title}`);
  if (description) embed.setDescription(description);
  return embed;
}

/**
 * Moderation embed (clean audit-ready card).
 */
export function modEmbed(action, target, moderator, reason, duration = null) {
  const embed = withBrandAuthor(baseEmbed(COLORS.WARNING), 'RAVIX • MODERATION')
    .setTitle(`${EMOJIS.SHIELD} ${action}`)
    .setDescription(`**Case logged** in server moderation history.\n${BRAND_DIVIDER}`)
    .addFields(
      { name: 'Member', value: `<@${target.id}>\n\`${target.tag ?? target.id}\``, inline: true },
      { name: 'Moderator', value: `<@${moderator.id}>`, inline: true },
      { name: 'Reason', value: `> ${reason || 'No reason provided'}`, inline: false }
    );

  if (duration) {
    embed.addFields({ name: 'Duration', value: `\`${formatDuration(duration)}\``, inline: true });
  }

  return embed;
}

/**
 * Level-up embed (Neon Lavender #C4B5FD).
 */
export function levelUpEmbed(user, newLevel, xp) {
  return withBrandAuthor(baseEmbed(COLORS.LAVENDER), 'RAVIX • LEVEL UP')
    .setTitle(`${EMOJIS.SPARKLES} Level Up!`)
    .setDescription(
      `GG ${user}! You just reached **Level ${newLevel}**!\n${BRAND_DIVIDER}`
    )
    .addFields(
      { name: 'New Level', value: `\`LVL ${newLevel}\``, inline: true },
      { name: 'Total XP', value: `\`${xp.toLocaleString()} XP\``, inline: true }
    )
    .setThumbnail(user.displayAvatarURL({ size: 256 }));
}

export { formatDuration };
