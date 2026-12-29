import { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { errorEmbed } from '../../utils/embeds.js';
import Warning from '../../../database/models/Warning.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View or manage warnings for a member')
    .addSubcommand((sub) =>
      sub.setName('list')
        .setDescription('View warnings for a member')
        .addUserOption((opt) => opt.setName('user').setDescription('Member to check').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('remove')
        .setDescription('Remove a specific warning by case ID')
        .addStringOption((opt) => opt.setName('case_id').setDescription('Case ID of the warning').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('clear')
        .setDescription('Clear all warnings for a member')
        .addUserOption((opt) => opt.setName('user').setDescription('Member to clear warnings for').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, member } = interaction;

    if (sub === 'list') {
      const target = interaction.options.getUser('user');
      await interaction.deferReply();

      const warnings = await Warning.find({ guildId: guild.id, userId: target.id, active: true })
        .sort({ createdAt: -1 })
        .limit(25)
        .lean();

      if (warnings.length === 0) {
        return interaction.editReply({
          embeds: [new EmbedBuilder()
            .setColor(COLORS.SUCCESS)
            .setTitle(`✅ ${target.username} — No Active Warnings`)
            .setDescription('This member has no active warnings.')
            .setTimestamp()],
        });
      }

      const description = warnings.map((w, i) =>
        `**${i + 1}.** \`${w.caseId}\` — ${w.reason}\n> By: ${w.moderatorUsername} | <t:${Math.floor(w.createdAt.getTime() / 1000)}:R>${w.expiresAt ? ` | Expires <t:${Math.floor(w.expiresAt.getTime() / 1000)}:R>` : ''}`
      ).join('\n\n');

      const embed = new EmbedBuilder()
        .setColor(COLORS.WARNING)
        .setTitle(`⚠️ ${target.username} — ${warnings.length} Active Warning(s)`)
        .setDescription(description)
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: 'RAVIX Moderation' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

    } else if (sub === 'remove') {
      if (!member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
        return interaction.reply({ embeds: [errorEmbed('No Permission', 'You need Moderate Members permission.')], ephemeral: true });
      }

      const caseId = interaction.options.getString('case_id').toUpperCase();
      await interaction.deferReply({ ephemeral: true });

      const warning = await Warning.findOneAndUpdate(
        { guildId: guild.id, caseId, active: true },
        { $set: { active: false } },
        { new: true }
      );

      if (!warning) {
        return interaction.editReply({ embeds: [errorEmbed('Not Found', `No active warning found with case ID \`${caseId}\`.`)] });
      }

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(COLORS.SUCCESS)
          .setTitle('✅ Warning Removed')
          .setDescription(`Warning \`${caseId}\` has been removed.`)
          .setTimestamp()],
      });

    } else if (sub === 'clear') {
      if (!member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) {
        return interaction.reply({ embeds: [errorEmbed('No Permission', 'You need Moderate Members permission.')], ephemeral: true });
      }

      const target = interaction.options.getUser('user');
      await interaction.deferReply({ ephemeral: true });

      const result = await Warning.updateMany(
        { guildId: guild.id, userId: target.id, active: true },
        { $set: { active: false } }
      );

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(COLORS.SUCCESS)
          .setTitle('✅ Warnings Cleared')
          .setDescription(`Cleared **${result.modifiedCount}** warning(s) for **${target.username}**.`)
          .setTimestamp()],
      });
    }
  },
};
