import { SlashCommandBuilder, ChannelType, PermissionsBitField } from 'discord.js';
import GuildSettings from '../../../database/models/GuildSettings.js';
import { baseEmbed } from '../../utils/embeds.js';
import { sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageGuild],
  data: new SlashCommandBuilder()
    .setName('serverlog')
    .setDescription('Configure RAVIX server audit logging')
    .addSubcommand((sub) =>
      sub
        .setName('setup')
        .setDescription('Set the server audit log channel and enable logging')
        .addChannelOption((opt) => opt.setName('channel').setDescription('Log channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
    )
    .addSubcommand((sub) => sub.setName('status').setDescription('View current logging status'))
    .addSubcommand((sub) => sub.setName('disable').setDescription('Disable server audit logging')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'setup') {
      const channel = interaction.options.getChannel('channel', true);
      await GuildSettings.findOneAndUpdate(
        { guildId },
        { $set: { loggingEnabled: true, logChannel: channel.id } },
        { upsert: true }
      );
      await sendSuccess(interaction, 'Server Logging Enabled', `Audit logs will be posted to <#${channel.id}>.`, { ephemeral: true });
      return;
    }

    if (sub === 'disable') {
      await GuildSettings.findOneAndUpdate({ guildId }, { $set: { loggingEnabled: false } }, { upsert: true });
      await sendSuccess(interaction, 'Server Logging Disabled', 'Server audit logging has been disabled.', { ephemeral: true });
      return;
    }

    const settings = await GuildSettings.findOne({ guildId }).select('loggingEnabled logChannel').lean();
    await safeReply(
      interaction,
      {
        embeds: [
          baseEmbed(COLORS.INFO)
            .setTitle('📋 Server Logging Status')
            .setDescription(
              `**Enabled:** ${settings?.loggingEnabled ? '✅ Yes' : '❌ No'}\n` +
                `**Channel:** ${settings?.logChannel ? `<#${settings.logChannel}>` : '*Not set*'}`
            ),
        ],
      },
      { ephemeral: true }
    );
  },
};
