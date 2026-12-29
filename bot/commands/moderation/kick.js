import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { modEmbed, errorEmbed, successEmbed } from '../../utils/embeds.js';
import { isModeratorAbove, isBotAbove } from '../../utils/permissions.js';
import { generateCaseId } from '../../utils/caseId.js';
import ModerationAction from '../../../database/models/ModerationAction.js';
import ActivityLog from '../../../database/models/ActivityLog.js';
import { getGuildSettings, incrementStat } from '../../services/guildService.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.KickMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for kick').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const { member: moderator, guild } = interaction;

    if (!target) {
      return interaction.reply({
        embeds: [errorEmbed('Missing Target', 'Usage: `/kick user:@member [reason]`')],
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const targetMember = guild.members.cache.get(target.id);
    if (!targetMember) {
      return interaction.editReply({ embeds: [errorEmbed('Not Found', 'That user is not in this server.')] });
    }

    if (!moderator.permissions.has(PermissionsBitField.Flags.KickMembers)) {
      return interaction.editReply({ embeds: [errorEmbed('No Permission', 'You need **Kick Members** permission.')] });
    }
    if (!isModeratorAbove(moderator, targetMember)) {
      return interaction.editReply({ embeds: [errorEmbed('Hierarchy Error', 'You cannot kick someone with an equal or higher role.')] });
    }
    if (!isBotAbove(guild.members.me, targetMember)) {
      return interaction.editReply({ embeds: [errorEmbed('Bot Hierarchy Error', "My role isn't high enough to kick this member.")] });
    }

    try {
      await target.send({ embeds: [modEmbed('Kick', { id: target.id, tag: target.tag }, moderator.user, reason)] });
    } catch {}

    try {
      await targetMember.kick(`${reason} | Mod: ${moderator.user.tag}`);
    } catch (err) {
      return interaction.editReply({ embeds: [errorEmbed('Kick Failed', err.message)] });
    }

    const caseId = generateCaseId();
    await ModerationAction.create({ guildId: guild.id, userId: target.id, moderatorId: moderator.id, moderatorUsername: moderator.user.username, action: 'kick', reason, caseId });
    await ActivityLog.create({ guildId: guild.id, type: 'member_kick', userId: moderator.id, username: moderator.user.username, targetId: target.id, targetName: target.username, description: `${target.username} was kicked. Reason: ${reason}` });
    await incrementStat(guild.id, 'totalModerationActions');

    const settings = await getGuildSettings(guild.id);
    if (settings.modLogChannel) {
      const logChannel = guild.channels.cache.get(settings.modLogChannel);
      if (logChannel) {
        const embed = modEmbed('Kick', { id: target.id, tag: target.tag || target.username }, moderator.user, reason);
        embed.addFields({ name: 'Case ID', value: caseId, inline: true });
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    await interaction.editReply({ embeds: [successEmbed('Member Kicked', `**${target.username}** has been kicked.\n**Case:** ${caseId}`)] });
  },
};
