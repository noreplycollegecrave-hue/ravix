import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { modEmbed, errorEmbed, successEmbed } from '../../utils/embeds.js';
import { formatDuration } from '../../utils/embeds.js';
import { isModeratorAbove, isBotAbove } from '../../utils/permissions.js';
import { generateCaseId } from '../../utils/caseId.js';
import ModerationAction from '../../../database/models/ModerationAction.js';
import { getGuildSettings, incrementStat } from '../../services/guildService.js';
import ActivityLog from '../../../database/models/ActivityLog.js';

const DURATION_OPTIONS = [
  { name: '60 seconds', value: 60_000 },
  { name: '5 minutes', value: 300_000 },
  { name: '10 minutes', value: 600_000 },
  { name: '1 hour', value: 3_600_000 },
  { name: '6 hours', value: 21_600_000 },
  { name: '12 hours', value: 43_200_000 },
  { name: '1 day', value: 86_400_000 },
  { name: '1 week', value: 604_800_000 },
];

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout (mute) a member')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ModerateMembers)
    .addUserOption((opt) => opt.setName('user').setDescription('Member to timeout').setRequired(true))
    .addIntegerOption((opt) =>
      opt.setName('duration')
        .setDescription('Timeout duration')
        .setRequired(true)
        .addChoices(...DURATION_OPTIONS)
    )
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const durationMs = interaction.options.getInteger('duration');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const { member: moderator, guild } = interaction;

    if (!target || !durationMs) {
      return interaction.reply({
        embeds: [errorEmbed('Missing Arguments', 'Usage: `/timeout user:@member duration:<time> [reason]`')],
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    const targetMember = guild.members.cache.get(target.id);
    if (!targetMember) return interaction.editReply({ embeds: [errorEmbed('Not Found', 'User not in server.')] });
    if (!isModeratorAbove(moderator, targetMember)) return interaction.editReply({ embeds: [errorEmbed('Hierarchy Error', 'You cannot timeout someone with an equal or higher role.')] });
    if (!isBotAbove(guild.members.me, targetMember)) return interaction.editReply({ embeds: [errorEmbed('Bot Hierarchy Error', "My role isn't high enough.")] });

    try {
      await targetMember.timeout(durationMs, `${reason} | Mod: ${moderator.user.tag}`);
    } catch (err) {
      return interaction.editReply({ embeds: [errorEmbed('Timeout Failed', err.message)] });
    }

    const caseId = generateCaseId();
    await ModerationAction.create({ guildId: guild.id, userId: target.id, moderatorId: moderator.id, moderatorUsername: moderator.user.username, action: 'timeout', reason, duration: durationMs, caseId });
    await ActivityLog.create({ guildId: guild.id, type: 'member_timeout', userId: moderator.id, username: moderator.user.username, targetId: target.id, targetName: target.username, description: `${target.username} was timed out for ${formatDuration(durationMs)}. Reason: ${reason}` });
    await incrementStat(guild.id, 'totalModerationActions');

    const settings = await getGuildSettings(guild.id);
    if (settings.modLogChannel) {
      const logChannel = guild.channels.cache.get(settings.modLogChannel);
      if (logChannel) {
        const embed = modEmbed('Timeout', { id: target.id, tag: target.tag || target.username }, moderator.user, reason, durationMs);
        embed.addFields({ name: 'Case ID', value: caseId, inline: true });
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    try {
      await target.send({ embeds: [modEmbed('Timeout', { id: target.id, tag: target.tag }, moderator.user, reason, durationMs)] });
    } catch {}

    await interaction.editReply({ embeds: [successEmbed('Member Timed Out', `**${target.username}** has been timed out for **${formatDuration(durationMs)}**.\n**Case:** ${caseId}`)] });
  },
};
