// ============================================================
// RAVIX UI — Select Menu Builders (String / User / Role / Channel)
// ============================================================

import {
  ActionRowBuilder,
  ChannelSelectMenuBuilder,
  RoleSelectMenuBuilder,
  StringSelectMenuBuilder,
  UserSelectMenuBuilder,
} from 'discord.js';
import { DISCORD_LIMITS, truncateText } from '../utils/limits.js';

export function stringSelect({ customId, placeholder = 'Select an option…', options = [], minValues = 1, maxValues = 1, disabled = false }) {
  const safeOptions = options.slice(0, DISCORD_LIMITS.SELECT_OPTIONS).map((o) => ({
    label: truncateText(o.label, 100),
    value: truncateText(o.value, 100),
    ...(o.description ? { description: truncateText(o.description, 100) } : {}),
    ...(o.emoji ? { emoji: o.emoji } : {}),
    ...(typeof o.default === 'boolean' ? { default: o.default } : {}),
  }));

  const menu = new StringSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(truncateText(placeholder, DISCORD_LIMITS.SELECT_PLACEHOLDER))
    .setMinValues(minValues)
    .setMaxValues(Math.min(maxValues, Math.max(1, safeOptions.length)))
    .setDisabled(disabled || safeOptions.length === 0)
    .addOptions(safeOptions);

  return new ActionRowBuilder().addComponents(menu);
}

export function userSelect({ customId, placeholder = 'Select a user…', minValues = 1, maxValues = 1, disabled = false }) {
  const menu = new UserSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(truncateText(placeholder, DISCORD_LIMITS.SELECT_PLACEHOLDER))
    .setMinValues(minValues)
    .setMaxValues(maxValues)
    .setDisabled(disabled);
  return new ActionRowBuilder().addComponents(menu);
}

export function roleSelect({ customId, placeholder = 'Select a role…', minValues = 1, maxValues = 1, disabled = false }) {
  const menu = new RoleSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(truncateText(placeholder, DISCORD_LIMITS.SELECT_PLACEHOLDER))
    .setMinValues(minValues)
    .setMaxValues(maxValues)
    .setDisabled(disabled);
  return new ActionRowBuilder().addComponents(menu);
}

export function channelSelect({ customId, placeholder = 'Select a channel…', channelTypes = [], minValues = 1, maxValues = 1, disabled = false }) {
  const menu = new ChannelSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(truncateText(placeholder, DISCORD_LIMITS.SELECT_PLACEHOLDER))
    .setMinValues(minValues)
    .setMaxValues(maxValues)
    .setDisabled(disabled);
  if (channelTypes.length > 0) menu.addChannelTypes(...channelTypes);
  return new ActionRowBuilder().addComponents(menu);
}
