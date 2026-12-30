// ============================================================
// RAVIX — /uptime
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { getBotStatus } from '../../core/client.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
import { discordTimestamp, formatDuration } from '../../utils/formatters.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: false,
  data: new SlashCommandBuilder()
    .setName('uptime')
    .setDescription('Check how long RAVIX has been online'),

  async execute(interaction, client) {
    const status = getBotStatus(client);
    const uptimeMs = status.bot.uptimeMs ?? Math.floor(process.uptime() * 1000);
    const startedAtMs = Date.now() - uptimeMs;
    const pingText = status.bot.pingMs !== null ? `${status.bot.pingMs}ms` : 'Unavailable';
    const memMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1);
    const avatarUrl = client?.user?.displayAvatarURL?.({ size: 64 }) ?? null;

    const embed = withBrandAuthor(baseEmbed(COLORS.SUCCESS), 'RAVIX • UPTIME', avatarUrl)
      .setTitle('⏱️ Bot Uptime')
      .setDescription(
        `RAVIX has been running for **${formatDuration(uptimeMs)}**.\n${BRAND_DIVIDER}`
      )
      .addFields(
        { name: '🟢 Status', value: status.bot.connected ? '`Online`' : `\`${status.bot.gatewayState}\``, inline: true },
        { name: '📡 Gateway Ping', value: `\`${pingText}\``, inline: true },
        { name: '🌐 Servers', value: `\`${status.bot.guildCount}\``, inline: true },
        { name: '🕒 Started', value: `${discordTimestamp(startedAtMs, 'R')}\n${discordTimestamp(startedAtMs, 'f')}`, inline: true },
        { name: '💾 Memory (RSS)', value: `\`${memMb} MB\``, inline: true }
      );

    await safeReply(interaction, { embeds: [embed] });
  },
};
