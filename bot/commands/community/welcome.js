import { SlashCommandBuilder, ChannelType, PermissionsBitField } from 'discord.js';
import GuildSettings from '../../../database/models/GuildSettings.js';
import { formatWelcomeMessage, safeWelcomeAllowedMentions } from '../../services/community/welcomeService.js';
import { baseEmbed } from '../../utils/embeds.js';
import { sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageGuild],
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Configure welcome messages')
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Set welcome channel and optional message')
        .addChannelOption((opt) => opt.setName('channel').setDescription('Welcome channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addStringOption((opt) => opt.setName('message').setDescription('Template ({user}, {username}, {server}, {memberCount})').setMaxLength(1500).setRequired(false))
    )
    .addSubcommand((sub) => sub.setName('test').setDescription('Preview the configured welcome message'))
    .addSubcommand((sub) => sub.setName('disable').setDescription('Disable welcome messages')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'setup') {
      const channel = interaction.options.getChannel('channel', true);
      const message = interaction.options.getString('message');
      const update = { welcomeEnabled: true, welcomeChannel: channel.id };
      if (message) update.welcomeMessage = message;

      await GuildSettings.findOneAndUpdate({ guildId }, { $set: update }, { upsert: true });
      await sendSuccess(interaction, 'Welcome Configured', `Welcome messages enabled in <#${channel.id}>.`, { ephemeral: true });
      return;
    }

    if (sub === 'disable') {
      await GuildSettings.findOneAndUpdate({ guildId }, { $set: { welcomeEnabled: false } }, { upsert: true });
      await sendSuccess(interaction, 'Welcome Disabled', 'Welcome messages have been disabled.', { ephemeral: true });
      return;
    }

    const settings = await GuildSettings.findOne({ guildId }).lean();
    const preview = formatWelcomeMessage(settings?.welcomeMessage, {
      userId: interaction.user.id,
      username: interaction.user.username,
      serverName: interaction.guild.name,
      memberCount: interaction.guild.memberCount,
    });

    await safeReply(
      interaction,
      {
        embeds: [baseEmbed(COLORS.CYAN).setTitle('👋 Welcome Preview').setDescription(preview).setThumbnail(interaction.user.displayAvatarURL({ size: 256 }))],
        allowedMentions: safeWelcomeAllowedMentions(interaction.user.id),
      },
      { ephemeral: true }
    );
  },
};
