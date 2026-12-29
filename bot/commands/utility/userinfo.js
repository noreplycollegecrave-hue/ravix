// ============================================================
// RAVIX — /userinfo
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
import { discordTimestamp, formatRoleList } from '../../utils/formatters.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: false,
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('View account and server details for a user')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('User to inspect (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') ?? interaction.user;
    const member = interaction.guild
      ? interaction.options.getMember('user') ??
        (targetUser.id === interaction.user.id
          ? interaction.member
          : interaction.guild.members?.cache?.get(targetUser.id) ?? null)
      : null;

    const avatarUrl = targetUser.displayAvatarURL?.({ size: 256 }) ?? null;
    const tagLine = targetUser.bot ? '🤖 Bot Account' : '👤 Member Profile';

    const embed = withBrandAuthor(baseEmbed(COLORS.LAVENDER), 'RAVIX • MEMBER CARD', avatarUrl)
      .setTitle(`${targetUser.username}`)
      .setDescription(`${tagLine} • \`${targetUser.tag ?? targetUser.username}\`\n${BRAND_DIVIDER}`)
      .setThumbnail(avatarUrl)
      .addFields(
        { name: '🆔 User ID', value: `\`${targetUser.id}\``, inline: true },
        { name: '📅 Account Created', value: discordTimestamp(targetUser.createdTimestamp, 'R'), inline: true }
      );

    if (member) {
      if (member.joinedTimestamp) {
        embed.addFields({
          name: '📥 Joined Server',
          value: discordTimestamp(member.joinedTimestamp, 'R'),
          inline: true,
        });
      }

      if (member.roles?.cache) {
        const roles = [...member.roles.cache.values()]
          .filter((r) => r.id !== interaction.guild?.id)
          .sort((a, b) => (b.position ?? 0) - (a.position ?? 0));

        embed.addFields({
          name: `🎭 Roles (${roles.length})`,
          value: formatRoleList(roles),
          inline: false,
        });
      }
    }

    await safeReply(interaction, { embeds: [embed] });
  },
};
