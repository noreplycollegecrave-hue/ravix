// ============================================================
// RAVIX — /serverinfo
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed, BRAND_DIVIDER, errorEmbed, withBrandAuthor } from '../../utils/embeds.js';
import { brandLinksRow } from '../../utils/buttons.js';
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

    const iconUrl = guild.iconURL?.({ size: 256 }) ?? null;
    const bannerUrl = guild.bannerURL?.({ size: 1024 }) ?? null;

    const embed = withBrandAuthor(baseEmbed(COLORS.CYAN), 'RAVIX • SERVER CARD', iconUrl)
      .setTitle(`🏰 ${guild.name}`)
      .setDescription(`Server overview & quick statistics.\n${BRAND_DIVIDER}`)
      .setThumbnail(iconUrl)
      .addFields(
        { name: '👑 Owner', value: guild.ownerId ? `<@${guild.ownerId}>` : 'Unknown', inline: true },
        { name: '📅 Created', value: discordTimestamp(guild.createdTimestamp, 'R'), inline: true },
        { name: '🆔 Server ID', value: `\`${guild.id}\``, inline: true },
        { name: '👥 Members', value: `\`${(guild.memberCount ?? 0).toLocaleString()}\``, inline: true },
        { name: '💬 Channels', value: `\`${guild.channels?.cache?.size ?? 0}\``, inline: true },
        { name: '🎭 Roles', value: `\`${guild.roles?.cache?.size ?? 0}\``, inline: true },
        { name: '✨ Boost Level', value: `\`Tier ${guild.premiumTier ?? 0}\` (${guild.premiumSubscriptionCount ?? 0} boosts)`, inline: true }
      );

    if (bannerUrl) embed.setImage(bannerUrl);

    await safeReply(interaction, { embeds: [embed], components: [brandLinksRow()] });
  },
};
