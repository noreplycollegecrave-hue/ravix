import { SlashCommandBuilder, ChannelType, PermissionsBitField, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { getGuildSettings } from '../../services/guildService.js';
import GuildSettings from '../../../database/models/GuildSettings.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Configure RAVIX channels and features for this server')
    .addSubcommand((sub) =>
      sub.setName('view').setDescription('View current server configuration')
    )
    .addSubcommand((sub) =>
      sub.setName('channel')
        .setDescription('Set a bot channel')
        .addStringOption((opt) =>
          opt.setName('type')
            .setDescription('Channel type to configure')
            .setRequired(true)
            .addChoices(
              { name: 'Welcome Channel', value: 'welcomeChannel' },
              { name: 'Goodbye Channel', value: 'goodbyeChannel' },
              { name: 'Log Channel', value: 'logChannel' },
              { name: 'Level-Up Channel', value: 'gaming.levelUpChannel' },
              { name: 'Mod Log Channel', value: 'moderation.logChannel' }
            )
        )
        .addChannelOption((opt) =>
          opt.setName('channel')
            .setDescription('Target text channel')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub.setName('feature')
        .setDescription('Enable or disable a RAVIX feature')
        .addStringOption((opt) =>
          opt.setName('name')
            .setDescription('Feature to toggle')
            .setRequired(true)
            .addChoices(
              { name: 'Gaming', value: 'gaming' },
              { name: 'Leveling / XP', value: 'leveling' },
              { name: 'Economy', value: 'economy' },
              { name: 'Moderation', value: 'moderation' },
              { name: 'AutoMod', value: 'automod' },
              { name: 'Tickets', value: 'tickets' },
              { name: 'Giveaways', value: 'giveaways' }
            )
        )
        .addBooleanOption((opt) =>
          opt.setName('enabled').setDescription('Enable or disable').setRequired(true)
        )
    ),

  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return interaction.reply({
        embeds: [errorEmbed('No Permission', 'You need **Manage Server** permission to configure RAVIX.')],
        ephemeral: true,
      });
    }

    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'view') {
      const settings = await getGuildSettings(guildId);
      const features = settings.features || {};
      const fmtCh = (id) => (id ? `<#${id}>` : '*Not set*');
      const fmtBool = (val) => (val ? '✅ On' : '❌ Off');

      const embed = new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle(`⚙️ RAVIX Setup — ${interaction.guild.name}`)
        .addFields(
          {
            name: 'Channels',
            value:
              `Welcome: ${fmtCh(settings.welcomeChannel)}\n` +
              `Goodbye: ${fmtCh(settings.goodbyeChannel)}\n` +
              `Logs: ${fmtCh(settings.logChannel)}\n` +
              `Level-Up: ${fmtCh(settings.gaming?.levelUpChannel)}\n` +
              `Mod Logs: ${fmtCh(settings.moderation?.logChannel)}`,
            inline: true,
          },
          {
            name: 'Features',
            value:
              `Gaming: ${fmtBool(features.gaming)}\n` +
              `Leveling: ${fmtBool(features.leveling)}\n` +
              `Economy: ${fmtBool(features.economy)}\n` +
              `Moderation: ${fmtBool(features.moderation)}\n` +
              `AutoMod: ${fmtBool(features.automod)}\n` +
              `Tickets: ${fmtBool(features.tickets)}\n` +
              `Giveaways: ${fmtBool(features.giveaways)}`,
            inline: true,
          }
        )
        .setFooter({ text: 'Use /setup channel or /setup feature to update' })
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'channel') {
      const type = interaction.options.getString('type');
      const channel = interaction.options.getChannel('channel');

      await GuildSettings.findOneAndUpdate(
        { guildId },
        { $set: { [type]: channel.id } },
        { new: true, upsert: true }
      );

      return interaction.reply({
        embeds: [successEmbed('Channel Updated', `Set **${type}** to <#${channel.id}>.`)],
        ephemeral: true,
      });
    }

    if (sub === 'feature') {
      const name = interaction.options.getString('name');
      const enabled = interaction.options.getBoolean('enabled');

      const update = { [`features.${name}`]: enabled };
      if (name === 'automod') update['automod.enabled'] = enabled;
      if (name === 'tickets') update['tickets.enabled'] = enabled;
      if (name === 'economy') update['economy.enabled'] = enabled;
      if (name === 'leveling') update['gaming.xpEnabled'] = enabled;

      await GuildSettings.findOneAndUpdate(
        { guildId },
        { $set: update },
        { new: true, upsert: true }
      );

      return interaction.reply({
        embeds: [successEmbed('Feature Updated', `**${name}** has been **${enabled ? 'enabled' : 'disabled'}**.`)],
        ephemeral: true,
      });
    }
  },
};
