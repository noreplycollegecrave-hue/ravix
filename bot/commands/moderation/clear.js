import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';
import ActivityLog from '../../../database/models/ActivityLog.js';

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Bulk delete messages from this channel')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages)
    .addIntegerOption((opt) =>
      opt.setName('amount')
        .setDescription('Number of messages to delete (1-100)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    )
    .addUserOption((opt) =>
      opt.setName('user').setDescription('Delete only messages from this user (optional)').setRequired(false)
    ),

  async execute(interaction) {
    const amount = interaction.options.getInteger('amount');
    const filterUser = interaction.options.getUser('user');
    const { channel, guild, member } = interaction;

    if (!member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return interaction.reply({ embeds: [errorEmbed('No Permission', 'You need **Manage Messages** permission.')], ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      let messages = await channel.messages.fetch({ limit: 100 });

      // Filter to messages younger than 14 days (Discord limitation)
      const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
      messages = messages.filter((m) => m.createdTimestamp > cutoff);

      if (filterUser) {
        messages = messages.filter((m) => m.author.id === filterUser.id);
      }

      messages = messages.first(amount);

      if (messages.length === 0) {
        return interaction.editReply({ embeds: [errorEmbed('No Messages', 'No eligible messages found to delete (messages must be under 14 days old).')] });
      }

      const deleted = await channel.bulkDelete(messages, true);

      await ActivityLog.create({
        guildId: guild.id,
        type: 'message_bulk_delete',
        userId: member.id,
        username: member.user.username,
        channelId: channel.id,
        description: `Bulk deleted ${deleted.size} messages in #${channel.name}${filterUser ? ` from ${filterUser.username}` : ''}`,
      });

      await interaction.editReply({
        embeds: [successEmbed('Messages Cleared', `Successfully deleted **${deleted.size}** messages.${filterUser ? `\nFiltered to messages from **${filterUser.username}**.` : ''}`)],
      });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('Clear Failed', err.message)] });
    }
  },
};
