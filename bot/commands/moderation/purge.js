import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { sendError, sendSuccess } from '../../utils/response.js';
import { recordAuditLog } from '../../services/logging/auditLogService.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageMessages],
  botPermissions: [PermissionsBitField.Flags.ManageMessages],
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Bulk delete messages with safe filters (up to 100, <14 days old)')
    .addIntegerOption((opt) =>
      opt.setName('amount').setDescription('Number of messages to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)
    )
    .addStringOption((opt) =>
      opt
        .setName('filter')
        .setDescription('Optional filter')
        .setRequired(false)
        .addChoices(
          { name: 'All messages', value: 'all' },
          { name: 'Bots only', value: 'bots' },
          { name: 'Contains links', value: 'links' },
          { name: 'From specific user', value: 'user' }
        )
    )
    .addUserOption((opt) => opt.setName('target').setDescription('Target user (when filter=user)').setRequired(false)),

  async execute(interaction) {
    const amount = interaction.options.getInteger('amount', true);
    const filter = interaction.options.getString('filter') ?? 'all';
    const target = interaction.options.getUser('target');

    if (filter === 'user' && !target) {
      await sendError(interaction, 'Target Required', 'Please provide a `target` user when using `filter:user`.');
      return;
    }

    const fetched = await interaction.channel.messages.fetch({ limit: amount });
    const filtered = fetched.filter((m) => {
      if (filter === 'bots') return m.author.bot;
      if (filter === 'links') return /https?:\/\//i.test(m.content || '');
      if (filter === 'user') return m.author.id === target.id;
      return true;
    });

    const deleted = await interaction.channel.bulkDelete(filtered, true);
    await recordAuditLog({
      guild: interaction.guild,
      guildId: interaction.guild.id,
      type: 'message_bulk_delete',
      userId: interaction.user.id,
      username: interaction.user.username,
      channelId: interaction.channel.id,
      description: `Purged ${deleted.size} message(s) in <#${interaction.channel.id}> (filter: ${filter})`,
    });

    await sendSuccess(
      interaction,
      'Messages Purged',
      `Deleted **${deleted.size}** message(s) matching filter \`${filter}\`.`,
      { ephemeral: true }
    );
  },
};
