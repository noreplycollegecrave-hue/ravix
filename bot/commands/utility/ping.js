// ============================================================
// RAVIX — /ping
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { getBotStatus } from '../../core/client.js';
import { baseEmbed } from '../../utils/embeds.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { safeReply } from '../../utils/response.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: false,
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check RAVIX gateway and API response latency'),

  async execute(interaction, client) {
    const start = Date.now();
    await safeReply(interaction, {
      embeds: [baseEmbed(COLORS.INFO).setTitle('🏓 Pinging...')],
    });
    const apiLatency = Date.now() - start;

    const status = getBotStatus(client);
    const wsPing = status.bot.pingMs;
    const wsDisplay = wsPing !== null ? `${wsPing}ms` : 'Unavailable';

    const color =
      wsPing === null || wsPing > 300
        ? COLORS.ERROR
        : wsPing > 150
          ? COLORS.WARNING
          : COLORS.SUCCESS;

    const embed = baseEmbed(color)
      .setTitle('🏓 Pong!')
      .addFields(
        { name: '📡 WebSocket Latency', value: `\`${wsDisplay}\``, inline: true },
        { name: '⚡ API Response Latency', value: `\`${apiLatency}ms\``, inline: true },
        {
          name: '💚 Bot Status',
          value: status.bot.connected ? '`Online`' : `\`${status.bot.gatewayState}\``,
          inline: true,
        }
      );

    // Edit the initial message in place instead of posting a duplicate follow-up
    if (typeof interaction.editReply === 'function') {
      await interaction.editReply({ embeds: [embed] });
    } else {
      await safeReply(interaction, { embeds: [embed] });
    }
  },
};
