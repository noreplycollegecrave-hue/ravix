import { SlashCommandBuilder, ChannelType, PermissionsBitField } from 'discord.js';
import GuildSettings from '../../../database/models/GuildSettings.js';
import { sendSuccess } from '../../utils/response.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageChannels],
  botPermissions: [PermissionsBitField.Flags.ManageChannels, PermissionsBitField.Flags.MoveMembers],
  data: new SlashCommandBuilder()
    .setName('voiceconfig')
    .setDescription('Configure Join-to-Create temporary voice channels')
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Enable Join-to-Create on a voice channel')
        .addChannelOption((opt) => opt.setName('channel').setDescription('Join-to-Create voice channel').addChannelTypes(ChannelType.GuildVoice).setRequired(true))
        .addChannelOption((opt) => opt.setName('category').setDescription('Optional category for created rooms').addChannelTypes(ChannelType.GuildCategory).setRequired(false))
    )
    .addSubcommand((sub) => sub.setName('disable').setDescription('Disable Join-to-Create temporary voice rooms')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'setup') {
      const channel = interaction.options.getChannel('channel', true);
      const category = interaction.options.getChannel('category');

      await GuildSettings.findOneAndUpdate(
        { guildId },
        {
          $set: {
            'joinToCreate.enabled': true,
            'joinToCreate.channelId': channel.id,
            'joinToCreate.categoryId': category?.id ?? null,
          },
        },
        { upsert: true }
      );
      await sendSuccess(
        interaction,
        'Temporary Voice Enabled',
        `Joining <#${channel.id}> will automatically create a personal voice room.`,
        { ephemeral: true }
      );
      return;
    }

    await GuildSettings.findOneAndUpdate(
      { guildId },
      { $set: { 'joinToCreate.enabled': false } },
      { upsert: true }
    );
    await sendSuccess(interaction, 'Temporary Voice Disabled', 'Join-to-Create has been disabled.', { ephemeral: true });
  },
};
