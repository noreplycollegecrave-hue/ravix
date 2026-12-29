import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';
import { generateCaseId } from '../../utils/caseId.js';
import ModerationAction from '../../../database/models/ModerationAction.js';
import { getGuildSettings, incrementStat } from '../../services/guildService.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user from the server')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.BanMembers)
    .addStringOption((opt) =>
      opt.setName('user_id').setDescription('The Discord user ID to unban').setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName('reason').setDescription('Reason for unban').setRequired(false)
    ),

  async execute(interaction) {
    const userId = interaction.options.getString('user_id').trim();
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const { member: moderator, guild } = interaction;

    await interaction.deferReply({ ephemeral: true });

    if (!/^\d{17,20}$/.test(userId)) {
      return interaction.editReply({ embeds: [errorEmbed('Invalid ID', 'Please provide a valid Discord user ID (17-20 digits).')] });
    }

    // Check if the user is actually banned
    const ban = await guild.bans.fetch(userId).catch(() => null);
    if (!ban) {
      return interaction.editReply({ embeds: [errorEmbed('Not Banned', `User \`${userId}\` is not currently banned.`)] });
    }

    try {
      await guild.bans.remove(userId, `${reason} | Mod: ${moderator.user.tag}`);
    } catch (err) {
      return interaction.editReply({ embeds: [errorEmbed('Unban Failed', err.message)] });
    }

    const caseId = generateCaseId();
    await ModerationAction.create({
      guildId: guild.id,
      userId,
      moderatorId: moderator.id,
      moderatorUsername: moderator.user.username,
      action: 'unban',
      reason,
      caseId,
    });
    await incrementStat(guild.id, 'totalModerationActions');

    const settings = await getGuildSettings(guild.id);
    if (settings.modLogChannel) {
      const logChannel = guild.channels.cache.get(settings.modLogChannel);
      if (logChannel) {
        const { EmbedBuilder } = await import('discord.js');
        const { COLORS } = await import('../../../shared/constants/index.js');
        const embed = new EmbedBuilder()
          .setColor(COLORS.SUCCESS)
          .setTitle('✅ Moderation Action: Unban')
          .addFields(
            { name: 'User ID', value: userId, inline: true },
            { name: 'Moderator', value: `<@${moderator.id}>`, inline: true },
            { name: 'Reason', value: reason },
            { name: 'Case ID', value: caseId, inline: true }
          )
          .setTimestamp();
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    await interaction.editReply({
      embeds: [successEmbed('User Unbanned', `User \`${userId}\` (**${ban.user?.tag ?? userId}**) has been unbanned.\n**Case:** ${caseId}`)],
    });
  },
};
