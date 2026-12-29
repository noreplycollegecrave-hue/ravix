// ============================================================
// RAVIX — /ping
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { getBotStatus } from '../../core/client.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { safeReply } from '../../utils/response.js';

function getPingBadge(ms) {
  if (ms === null || ms === undefined) return { label: 'Unavailable', color: COLORS.WARNING, dot: '⚪' };
  if (ms <= 150) return { label: 'Optimal', color: COLORS.SUCCESS, dot: '🟢' };
  if (ms <= 300) return { label: 'Moderate', color: COLORS.WARNING, dot: '🟡' };
  return { label: 'High', color: COLORS.ERROR, dot: '🔴' };
}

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
      embeds: [
        withBrandAuthor(baseEmbed(COLORS.INFO), 'RAVIX • NETWORK')
          .setTitle('🏓 Pinging...')
          .setDescription('Measuring gateway and API round-trip latency...'),
      ],
    });
    const apiLatency = Date.now() - start;

    const status = getBotStatus(client);
    const wsPing = status.bot.pingMs;
    const badge = getPingBadge(wsPing);
    const wsDisplay = wsPing !== null ? `${wsPing}ms` : 'Unavailable';

    const embed = withBrandAuthor(
      baseEmbed(badge.color),
      'RAVIX • NETWORK STATUS',
      client?.user?.displayAvatarURL?.({ size: 64 }) ?? null
    )
      .setTitle('🏓 Pong!')
      .setDescription(`${badge.dot} Connection quality: **${badge.label}**\n${BRAND_DIVIDER}`)
      .addFields(
        { name: '📡 Gateway Ping', value: `\`${wsDisplay}\``, inline: true },
        { name: '⚡ API Round-Trip', value: `\`${apiLatency}ms\``, inline: true },
        {
          name: '💚 Status',
          value: status.bot.connected ? '`Online`' : `\`${status.bot.gatewayState}\``,
          inline: true,
        }
      );

    if (typeof interaction.editReply === 'function') {
      await interaction.editReply({ embeds: [embed] });
    } else {
      await safeReply(interaction, { embeds: [embed] });
    }
  },
};
