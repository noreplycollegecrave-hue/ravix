// ============================================================
// RAVIX UI — Typed Colored Button Builders (Reuses bot/utils/buttons.js)
// ============================================================

import { ButtonStyle } from 'discord.js';
import { actionButton, linkButton, brandLinksRow, BOT_INVITE_URL, DASHBOARD_URL } from '../../utils/buttons.js';
import { DISCORD_LIMITS, truncateText } from '../utils/limits.js';

const build = (style) => (opts) =>
  actionButton({
    ...opts,
    label: truncateText(opts.label, DISCORD_LIMITS.BUTTON_LABEL),
    style,
  });

export const primaryButton = build(ButtonStyle.Primary);
export const secondaryButton = build(ButtonStyle.Secondary);
export const successButton = build(ButtonStyle.Success);
export const dangerButton = build(ButtonStyle.Danger);
export { linkButton, brandLinksRow, BOT_INVITE_URL, DASHBOARD_URL };
