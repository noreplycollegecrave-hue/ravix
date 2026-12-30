// ============================================================
// RAVIX — /botinfo
// ============================================================

import { SlashCommandBuilder, version as djsVersion } from 'discord.js';
import { getBotStatus } from '../../core/client.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
import { brandLinksRow } from '../../utils/buttons.js';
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
    const avatarUrl = botUser?.displayAvatarURL?.({ size: 256 }) ?? null;

    const embed = withBrandAuthor(baseEmbed(COLORS.INFO), 'RAVIX • SYSTEM CARD', avatarUrl)
      .setTitle('🦊 RAVIX Bot Information')
      .setDescription(
        `All-in-one Discord gaming, arena, moderation, AI & SaaS platform.\n${BRAND_DIVIDER}`
      )
      .setThumbnail(avatarUrl)
      .addFields(
        { name: '🤖 Identity', value: `**${botUser?.tag ?? 'RAVIX'}**\n\`${botUser?.id ?? 'N/A'}\``, inline: true },
        { name: '🌐 Scale', value: `Servers: \`${status.bot.guildCount}\`\nUptime: \`${formatDuration(status.bot.uptimeMs)}\``, inline: true },
        { name: '📡 Connectivity', value: `Ping: \`${pingText}\`\nDB: \`${status.database.connected ? 'Connected' : status.database.state}\``, inline: true },
        { name: '📚 Discord.js', value: `\`v${djsVersion}\``, inline: true },
        { name: '🟢 Node.js', value: `\`${process.version}\``, inline: true },
        { name: '🏷️ RAVIX', value: `\`v${BOT_VERSION}\``, inline: true }
      );

    await safeReply(interaction, { embeds: [embed], components: [brandLinksRow()] });
  },
};
