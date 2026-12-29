// ============================================================
// RAVIX — Safe Discord Interaction Response Utilities
// ============================================================

import { MessageFlags } from 'discord.js';
import { errorEmbed, infoEmbed, successEmbed, warnEmbed } from './embeds.js';
import logger from './logger.js';

function normalizeOptions(payload, ephemeral = false) {
  const options = typeof payload === 'string' ? { content: payload } : { ...payload };

  if (ephemeral) {
    options.flags = (options.flags ?? 0) | MessageFlags.Ephemeral;
  }

  return options;
}

/**
 * Safely replies, edits a deferred reply, or sends a follow-up without ever double-replying.
 */
export async function safeReply(interaction, payload, { ephemeral = false } = {}) {
  const options = normalizeOptions(payload, ephemeral);

  try {
    if (interaction.deferred && !interaction.replied) {
      const { flags, ...editOptions } = options;
      return await interaction.editReply(editOptions);
    }

    if (interaction.replied) {
      return await interaction.followUp(options);
    }

    return await interaction.reply(options);
  } catch (err) {
    logger.warn(
      {
        err: err.message,
        code: err.code,
        command: interaction.commandName,
        replied: Boolean(interaction.replied),
        deferred: Boolean(interaction.deferred),
      },
      'Failed to send interaction response'
    );
    return null;
  }
}

/**
 * Safely defers an interaction reply if it hasn't been acknowledged yet.
 */
export async function safeDefer(interaction, { ephemeral = false } = {}) {
  if (interaction.replied || interaction.deferred) return false;
  try {
    await interaction.deferReply(ephemeral ? { flags: MessageFlags.Ephemeral } : undefined);
    return true;
  } catch (err) {
    logger.warn(
      { err: err.message, code: err.code, command: interaction.commandName },
      'Failed to defer interaction'
    );
    return false;
  }
}

export async function sendSuccess(interaction, title, description, options = {}) {
  return safeReply(interaction, { embeds: [successEmbed(title, description)] }, options);
}

export async function sendError(interaction, title, description, options = { ephemeral: true }) {
  return safeReply(interaction, { embeds: [errorEmbed(title, description)] }, options);
}

export async function sendInfo(interaction, title, description, options = {}) {
  return safeReply(interaction, { embeds: [infoEmbed(title, description)] }, options);
}

export async function sendWarning(interaction, title, description, options = { ephemeral: true }) {
  return safeReply(interaction, { embeds: [warnEmbed(title, description)] }, options);
}
