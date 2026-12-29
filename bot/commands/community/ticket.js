import {
  SlashCommandBuilder, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, PermissionsBitField
} from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { getGuildSettings } from '../../services/guildService.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Ticket system management')
    .addSubcommand((sub) =>
      sub.setName('panel')
        .setDescription('Post a ticket creation panel in this channel')
    )
    .addSubcommand((sub) =>
      sub.setName('close')
        .setDescription('Close the current ticket')
    )
    .addSubcommand((sub) =>
      sub.setName('add')
        .setDescription('Add a user to the current ticket')
        .addUserOption((opt) => opt.setName('user').setDescription('User to add').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, channel, member } = interaction;
    const settings = await getGuildSettings(guild.id);

    if (sub === 'panel') {
      if (!member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return interaction.reply({ embeds: [errorEmbed('No Permission', 'You need Manage Server permission.')], ephemeral: true });
      }

      if (!settings.tickets?.enabled) {
        return interaction.reply({ embeds: [errorEmbed('Tickets Disabled', 'The ticket system is not enabled. Enable it in the dashboard.')], ephemeral: true });
      }

      const categories = settings.tickets?.categories ?? [];
      const embed = new EmbedBuilder()
        .setColor(COLORS.CYAN)
        .setTitle('🎫 Support Tickets')
        .setDescription('Need help? Click below to open a support ticket.\nOur team will assist you as soon as possible.')
        .setFooter({ text: 'RAVIX Ticket System' });

      let components;
      if (categories.length > 1) {
        const selectMenu = new StringSelectMenuBuilder()
          .setCustomId('ticket_category_open')
          .setPlaceholder('Select a category...')
          .addOptions(categories.map((cat) => ({
            label: cat.name,
            description: cat.description || `Open a ${cat.name} ticket`,
            value: cat.id,
            emoji: cat.emoji || '🎫',
          })));
        components = [new ActionRowBuilder().addComponents(selectMenu)];
      } else {
        const btn = new ButtonBuilder()
          .setCustomId('ticket_open')
          .setLabel('Open a Ticket')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('🎫');
        components = [new ActionRowBuilder().addComponents(btn)];
      }

      await channel.send({ embeds: [embed], components });
      await interaction.reply({ content: '✅ Ticket panel posted!', ephemeral: true });

    } else if (sub === 'close') {
      // Check if this is a ticket channel by looking at the topic/name
      if (!channel.name.startsWith('ticket-')) {
        return interaction.reply({ embeds: [errorEmbed('Not a Ticket', 'This command must be used inside a ticket channel.')], ephemeral: true });
      }

      const { default: Ticket } = await import('../../../database/models/Ticket.js');
      const ticket = await Ticket.findOne({ guildId: guild.id, channelId: channel.id, status: 'open' });

      if (!ticket) {
        return interaction.reply({ embeds: [errorEmbed('Not Found', 'No open ticket found for this channel.')], ephemeral: true });
      }

      const isOwner = ticket.userId === interaction.user.id;
      const isSupport = member.permissions.has(PermissionsBitField.Flags.ManageChannels);

      if (!isOwner && !isSupport) {
        return interaction.reply({ embeds: [errorEmbed('No Permission', 'Only the ticket owner or staff can close this ticket.')], ephemeral: true });
      }

      ticket.status = 'closed';
      ticket.closedBy = interaction.user.id;
      ticket.closedAt = new Date();
      await ticket.save();

      await interaction.reply({ embeds: [successEmbed('Ticket Closed', 'This ticket will be deleted in 10 seconds.')] });
      setTimeout(() => channel.delete('Ticket closed').catch(() => {}), 10_000);

    } else if (sub === 'add') {
      if (!channel.name.startsWith('ticket-')) {
        return interaction.reply({ embeds: [errorEmbed('Not a Ticket', 'This command must be used inside a ticket channel.')], ephemeral: true });
      }

      const targetUser = interaction.options.getUser('user');
      const targetMember = guild.members.cache.get(targetUser.id);

      if (!targetMember) {
        return interaction.reply({ embeds: [errorEmbed('Not Found', 'That user is not in this server.')], ephemeral: true });
      }

      await channel.permissionOverwrites.edit(targetMember, {
        ViewChannel: true, SendMessages: true, ReadMessageHistory: true,
      });

      await interaction.reply({ embeds: [successEmbed('User Added', `<@${targetUser.id}> has been added to this ticket.`)] });
    }
  },
};
