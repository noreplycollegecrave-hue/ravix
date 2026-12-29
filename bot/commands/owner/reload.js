// ============================================================
// RAVIX — Owner Command: /reload
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { reloadCommand } from '../../core/commandLoader.js';
import { sendError, sendSuccess } from '../../utils/response.js';

export default {
  cooldown: 2,
  ownerOnly: true,
  guildOnly: false,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('reload')
    .setDescription('Owner-only: reload a registered slash command')
    .addStringOption((opt) =>
      opt
        .setName('command')
        .setDescription('Name of the command to reload')
        .setRequired(true)
    ),

  async execute(interaction, client) {
    const commandName = interaction.options.getString('command', true).toLowerCase().trim();

    if (!client.commands?.has(commandName)) {
      await sendError(
        interaction,
        'Command Not Found',
        `No registered command named \`/${commandName}\` was found.`
      );
      return;
    }

    try {
      await reloadCommand(client, commandName);
      await sendSuccess(
        interaction,
        'Command Reloaded',
        `Successfully reloaded \`/${commandName}\`.`,
        { ephemeral: true }
      );
    } catch (err) {
      await sendError(
        interaction,
        'Reload Failed',
        `Failed to reload \`/${commandName}\`: ${err.message}`
      );
    }
  },
};
