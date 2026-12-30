// ============================================================
// RAVIX UI — Modal & Text Input Builders
// ============================================================

import { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';
import { DISCORD_LIMITS, truncateText } from '../utils/limits.js';

export function buildTextInput({
  customId,
  label,
  style = TextInputStyle.Short,
  placeholder = '',
  required = true,
  minLength,
  maxLength,
  value,
}) {
  const input = new TextInputBuilder()
    .setCustomId(customId)
    .setLabel(truncateText(label, 45))
    .setStyle(style)
    .setRequired(required);

  if (placeholder) input.setPlaceholder(truncateText(placeholder, 100));
  if (typeof minLength === 'number') input.setMinLength(minLength);
  if (typeof maxLength === 'number') input.setMaxLength(maxLength);
  if (typeof value === 'string') input.setValue(value);

  return new ActionRowBuilder().addComponents(input);
}

export function buildModal({ customId, title, inputs = [] }) {
  const modal = new ModalBuilder()
    .setCustomId(customId)
    .setTitle(truncateText(title, DISCORD_LIMITS.MODAL_TITLE));

  // Discord allows at most 5 text input rows per modal
  modal.addComponents(...inputs.slice(0, 5));
  return modal;
}
