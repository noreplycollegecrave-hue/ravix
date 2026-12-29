// ============================================================
// RAVIX — /botinfo
// ============================================================

import { SlashCommandBuilder, version as djsVersion } from 'discord.js';
import { getBotStatus } from '../../core/client.js';
import { baseEmbed } from '../../utils/embeds.js';
import { formatDuration } from '../../utils/formatters.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

const BOT_VERSION = '1.0.0';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: false,
  data: new SlashCommandBuilder()
    .setName('botinfo')
    .setDescription('View RAVIX status, versions, and statistics'),

  async execute(interaction, client) {
    const status = getBotStatus(client);
    const botUser = client.user;
    const pingText = status.bot.pingMs !== null ? `${status.bot.pingMs}ms` : 'N/A';

    const embed = baseEmbed(COLORS.INFO)
      .setTitle('🦊 RAVIX Bot Information')
      .setThumbnail(botUser?.displayAvatarURL?.({ size: 256 }) ?? null)
      .addFields(
        { name: '🤖 Username', value: botUser?.tag ?? 'RAVIX', inline: true },
        { name: '🆔 Bot ID', value: `\`${botUser?.id ?? 'N/A'}\``, inline: true },
        { name: '🏷️ Bot Version', value: `\`v${BOT_VERSION}\``, inline: true },
        { name: '📚 Discord.js', value: `\`v${djsVersion}\``, inline: true },
        { name: '🟢 Node.js', value: `\`${process.version}\``, inline: true },
        { name: '⏱️ Uptime', value: `\`${formatDuration(status.bot.uptimeMs)}\``, inline: true },
        { name: '🌐 Servers', value: `\`${status.bot.guildCount}\``, inline: true },
        { name: '📡 Ping', value: `\`${pingText}\``, inline: true },
        {
          name: '🗄️ Database',
          value: status.database.connected ? '`Connected`' : `\`${status.database.state}\``,
          inline: true,
        }
      );

    await safeReply(interaction, { embeds: [embed] });
  },
};
