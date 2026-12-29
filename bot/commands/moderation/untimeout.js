import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';
import { generateCaseId } from '../../utils/caseId.js';
import ModerationAction from '../../../database/models/ModerationAction.js';
import { getGuildSettings, incrementStat } from '../../services/guildService.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('untimeout')
    .setDescription('Remove a timeout from a member')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to remove timeout from').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const { member: moderator, guild } = interaction;

    if (!target) {
      return interaction.reply({
        embeds: [errorEmbed('Missing Target', 'Usage: `/untimeout user:@member [reason]`')],
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const targetMember = guild.members.cache.get(target.id);
    if (!targetMember) {
      return interaction.editReply({ embeds: [errorEmbed('Not Found', 'That user is not in this server.')] });
    }

    if (!targetMember.isCommunicationDisabled()) {
      return interaction.editReply({ embeds: [errorEmbed('No Timeout', 'That member is not currently timed out.')] });
    }

    try {
      await targetMember.timeout(null, `${reason} | Mod: ${moderator.user.tag}`);
    } catch (err) {
      return interaction.editReply({ embeds: [errorEmbed('Failed', err.message)] });
    }

    const caseId = generateCaseId();
    await ModerationAction.create({
      guildId: guild.id, userId: target.id,
      moderatorId: moderator.id, moderatorUsername: moderator.user.username,
      action: 'untimeout', reason, caseId,
    });
    await incrementStat(guild.id, 'totalModerationActions');

    await interaction.editReply({
      embeds: [successEmbed('Timeout Removed', `**${target.username}**'s timeout has been removed.\n**Case:** ${caseId}`)],
    });
  },
};
