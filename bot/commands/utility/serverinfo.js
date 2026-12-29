// ============================================================
// RAVIX — /serverinfo
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed, errorEmbed } from '../../utils/embeds.js';
import { discordTimestamp } from '../../utils/formatters.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('View information about this Discord server'),

  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild) {
      await safeReply(
        interaction,
        { embeds: [errorEmbed('Server Only', 'This command can only be used inside a server.')] },
        { ephemeral: true }
      );
      return;
    }

    const embed = baseEmbed(COLORS.CYAN)
      .setTitle(`🏰 ${guild.name}`)
      .setThumbnail(guild.iconURL?.({ size: 256 }) ?? null)
      .addFields(
        { name: '🆔 Server ID', value: `\`${guild.id}\``, inline: true },
        { name: '👑 Owner', value: guild.ownerId ? `<@${guild.ownerId}>` : 'Unknown', inline: true },
        { name: '📅 Created', value: discordTimestamp(guild.createdTimestamp, 'R'), inline: true },
        { name: '👥 Members', value: `\`${(guild.memberCount ?? 0).toLocaleString()}\``, inline: true },
        { name: '💬 Channels', value: `\`${guild.channels?.cache?.size ?? 0}\``, inline: true },
        { name: '🎭 Roles', value: `\`${guild.roles?.cache?.size ?? 0}\``, inline: true }
      );

    await safeReply(interaction, { embeds: [embed] });
  },
};
