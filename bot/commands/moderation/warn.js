import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { errorEmbed, successEmbed, warnEmbed, modEmbed } from '../../utils/embeds.js';
import { isModeratorAbove } from '../../utils/permissions.js';
import { generateCaseId } from '../../utils/caseId.js';
import Warning from '../../../database/models/Warning.js';
import ModerationAction from '../../../database/models/ModerationAction.js';
import ActivityLog from '../../../database/models/ActivityLog.js';
import { getGuildSettings, incrementStat } from '../../services/guildService.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to warn').setRequired(true))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for warning').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason');
    const { member: moderator, guild } = interaction;

    if (!target || !reason) {
      return interaction.reply({
        embeds: [errorEmbed('Missing Arguments', 'Usage: `/warn user:@member reason:<text>`')],
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const targetMember = guild.members.cache.get(target.id);
    if (!targetMember) {
      return interaction.editReply({ embeds: [errorEmbed('Not Found', 'That user is not in this server.')] });
    }
    if (target.bot) {
      return interaction.editReply({ embeds: [errorEmbed('Invalid Target', "You can't warn a bot.")] });
    }
    if (!isModeratorAbove(moderator, targetMember)) {
      return interaction.editReply({ embeds: [errorEmbed('Hierarchy Error', 'You cannot warn someone with an equal or higher role.')] });
    }

    const settings = await getGuildSettings(guild.id);
    const warnExpiryDays = settings.moderation?.warnExpiryDays ?? 30;
    const expiresAt = warnExpiryDays > 0 ? new Date(Date.now() + warnExpiryDays * 24 * 60 * 60 * 1000) : null;

    const caseId = generateCaseId();
    await Warning.create({ guildId: guild.id, userId: target.id, moderatorId: moderator.id, moderatorUsername: moderator.user.username, reason, expiresAt, caseId });
    await ModerationAction.create({ guildId: guild.id, userId: target.id, moderatorId: moderator.id, moderatorUsername: moderator.user.username, action: 'warn', reason, caseId });
    await ActivityLog.create({ guildId: guild.id, type: 'member_warn', userId: moderator.id, username: moderator.user.username, targetId: target.id, targetName: target.username, description: `${target.username} was warned. Reason: ${reason}` });
    await incrementStat(guild.id, 'totalModerationActions');

    // Count active warnings
    const activeWarnings = await Warning.countDocuments({ guildId: guild.id, userId: target.id, active: true });

    // DM the warned user
    try {
      await target.send({
        embeds: [warnEmbed('You\'ve Been Warned', `**Server:** ${guild.name}\n**Reason:** ${reason}\n**Active Warnings:** ${activeWarnings}`)],
      });
    } catch {}

    // Auto-escalation
    const timeoutThreshold = settings.moderation?.warnThresholdTimeout ?? 3;
    const banThreshold = settings.moderation?.warnThresholdBan ?? 5;

    if (activeWarnings >= banThreshold && targetMember.bannable) {
      await guild.bans.create(target.id, { reason: `Exceeded warning threshold (${activeWarnings} warnings)` });
      await ModerationAction.create({ guildId: guild.id, userId: target.id, moderatorId: guild.members.me.id, moderatorUsername: 'RAVIX AutoMod', action: 'ban', reason: `Auto-ban: ${activeWarnings} warnings`, caseId: generateCaseId() });
    } else if (activeWarnings >= timeoutThreshold && targetMember.moderatable) {
      const timeoutDuration = settings.moderation?.defaultTimeoutDuration ?? 600_000;
      await targetMember.timeout(timeoutDuration, `Auto-timeout: ${activeWarnings} warnings`);
    }

    // Log to mod channel
    if (settings.modLogChannel) {
      const logChannel = guild.channels.cache.get(settings.modLogChannel);
      if (logChannel) {
        const embed = modEmbed('Warn', { id: target.id, tag: target.tag || target.username }, moderator.user, reason);
        embed.addFields(
          { name: 'Case ID', value: caseId, inline: true },
          { name: 'Active Warnings', value: activeWarnings.toString(), inline: true }
        );
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    await interaction.editReply({
      embeds: [successEmbed('Member Warned', `**${target.username}** has been warned.\n**Reason:** ${reason}\n**Active Warnings:** ${activeWarnings}\n**Case:** ${caseId}`)],
    });
  },
};
