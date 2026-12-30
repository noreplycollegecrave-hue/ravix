// ============================================================
// RAVIX — Reusable Colored Button & Link Row Kit
// ============================================================

import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { BOT_CREATOR_SERVER } from './embeds.js';
import { EMOJIS } from '../../shared/constants/emojis.js';

export const BOT_INVITE_URL =
  'https://discord.com/api/oauth2/authorize?client_id=1587481707974758575&permissions=8&scope=bot%20applications.commands';
export const DASHBOARD_URL = 'https://ravix-dashboard.vercel.app/';

/**
 * Creates a styled interactive button (Primary/Success/Danger/Secondary).
 */
export function actionButton({ customId, label, style = ButtonStyle.Primary, emoji = null, disabled = false }) {
  const btn = new ButtonBuilder()
    .setCustomId(customId)
    .setLabel(label)
    .setStyle(style)
    .setDisabled(disabled);
  if (emoji) btn.setEmoji(emoji);
  return btn;
}

/**
 * Creates a clickable external link button.
 */
export function linkButton({ label, url, emoji = null }) {
  const btn = new ButtonBuilder()
    .setLabel(label)
    .setURL(url)
    .setStyle(ButtonStyle.Link);
  if (emoji) btn.setEmoji(emoji);
  return btn;
}

/**
 * Standard RAVIX brand action row: Invite • Dashboard • Owner's Server.
 */
export function brandLinksRow() {
  return new ActionRowBuilder().addComponents(
    linkButton({ label: 'Invite RAVIX', url: BOT_INVITE_URL, emoji: EMOJIS.FOX }),
    linkButton({ label: 'Dashboard', url: DASHBOARD_URL, emoji: EMOJIS.GLOBE }),
    linkButton({ label: "Owner's Server", url: BOT_CREATOR_SERVER, emoji: EMOJIS.SPARKLES })
  );
}
