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
    .setName('ban')
    .setDescription('Ban a member from the server')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.BanMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to ban').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for the ban').setRequired(false))
    .addIntegerOption((opt) =>
      opt.setName('delete_days')
        .setDescription('Days of messages to delete (0-7)')
        .setMinValue(0)
        .setMaxValue(7)
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const deleteDays = interaction.options.getInteger('delete_days') ?? 0;
    const { member: moderator, guild } = interaction;

    if (!target) {
      return interaction.reply({
        embeds: [errorEmbed('Missing Target', 'Usage: `/ban user:@member [reason]`')],
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const targetMember = guild.members.cache.get(target.id);

    // Permission checks
    if (!moderator.permissions.has(PermissionsBitField.Flags.BanMembers)) {
      return interaction.editReply({ embeds: [errorEmbed('No Permission', 'You need **Ban Members** permission.')] });
    }
    if (targetMember && !isModeratorAbove(moderator, targetMember)) {
      return interaction.editReply({ embeds: [errorEmbed('Hierarchy Error', 'You cannot ban someone with an equal or higher role.')] });
    }
    if (targetMember && !isBotAbove(guild.members.me, targetMember)) {
      return interaction.editReply({ embeds: [errorEmbed('Bot Hierarchy Error', "My role isn't high enough to ban this member.")] });
    }

    // DM user before ban
    try {
      await target.send({
        embeds: [modEmbed('Ban', { id: target.id, tag: target.tag }, moderator.user, reason)],
      });
    } catch {
      // Can't DM - continue
    }

    try {
      await guild.bans.create(target.id, {
        reason: `${reason} | Mod: ${moderator.user.tag}`,
        deleteMessageSeconds: deleteDays * 86400,
      });
    } catch (err) {
      return interaction.editReply({ embeds: [errorEmbed('Ban Failed', `Could not ban ${target.username}: ${err.message}`)] });
    }

    const caseId = generateCaseId();

    await ModerationAction.create({
      guildId: guild.id,
      userId: target.id,
      moderatorId: moderator.id,
      moderatorUsername: moderator.user.username,
      action: 'ban',
      reason,
      caseId,
    });

    await ActivityLog.create({
      guildId: guild.id,
      type: 'member_ban',
      userId: moderator.id,
      username: moderator.user.username,
      targetId: target.id,
      targetName: target.username,
      description: `${target.username} was banned. Reason: ${reason}`,
    });

    await incrementStat(guild.id, 'totalModerationActions');

    // Log to mod channel
    const settings = await getGuildSettings(guild.id);
    if (settings.modLogChannel) {
      const logChannel = guild.channels.cache.get(settings.modLogChannel);
      if (logChannel) {
        const embed = modEmbed('Ban', { id: target.id, tag: target.tag || target.username }, moderator.user, reason);
        embed.addFields({ name: 'Case ID', value: caseId, inline: true });
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    await interaction.editReply({
      embeds: [successEmbed('Member Banned', `**${target.username}** has been banned.\n**Case:** ${caseId}`)],
    });
  },
};
