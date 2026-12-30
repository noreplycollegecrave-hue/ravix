import {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder,
  ButtonStyle, PermissionsBitField, ChannelType
} from 'discord.js';
import Ticket from '../../database/models/Ticket.js';
import { getGuildSettings, incrementStat } from './guildService.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import { COLORS } from '../../shared/constants/index.js';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger.js';

/**
 * Handle a ticket open button press.
 */
export async function handleTicketButton(interaction) {
  const { guild, user, customId } = interaction;

  if (customId === 'ticket_open') {
    await openTicket(interaction, guild, user, null);
    return;
  }

  if (customId.startsWith('ticket_open_')) {
    const categoryId = customId.replace('ticket_open_', '');
    await openTicket(interaction, guild, user, categoryId);
    return;
  }

  if (customId.startsWith('ticket_close_')) {
    await closeTicket(interaction);
    return;
  }

  if (customId.startsWith('ticket_claim_')) {
    await claimTicket(interaction);
    return;
  }
}

export async function handleTicketCategorySelect(interaction) {
  const categoryId = interaction.values[0];
  await openTicket(interaction, interaction.guild, interaction.user, categoryId);
}

async function openTicket(interaction, guild, user, categoryId) {
  await interaction.deferReply({ ephemeral: true });

  const settings = await getGuildSettings(guild.id);
  if (!settings.tickets?.enabled) {
    return interaction.editReply({ content: '❌ The ticket system is not enabled on this server.' });
  }

  // Max tickets check
  const maxOpen = settings.tickets?.maxOpenPerUser ?? 1;
  const openCount = await Ticket.countDocuments({ guildId: guild.id, userId: user.id, status: 'open' });
  if (openCount >= maxOpen) {
    return interaction.editReply({ content: `❌ You already have ${openCount} open ticket(s). Please wait for them to be resolved.` });
  }

  const category = categoryId
    ? settings.tickets.categories.find((c) => c.id === categoryId)
    : settings.tickets.categories[0];

  const ticketId = `ticket-${uuidv4().slice(0, 8)}`;
  const categoryName = category?.name ?? 'General';
  const supportRoles = category?.supportRoles ?? [];

  // Create ticket channel
  const permissionOverwrites = [
    { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
    { id: user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] },
    { id: guild.members.me.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageChannels] },
  ];

  for (const roleId of supportRoles) {
    const role = guild.roles.cache.get(roleId);
    if (role) {
      permissionOverwrites.push({
        id: roleId,
        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory],
      });
    }
  }

  let channel;
  try {
    channel = await guild.channels.create({
      name: `ticket-${user.username.toLowerCase().slice(0, 20)}`,
      type: ChannelType.GuildText,
      parent: category?.categoryChannelId ?? null,
      permissionOverwrites,
      topic: `Ticket by ${user.username} | Category: ${categoryName}`,
    });
  } catch (err) {
    logger.error(`Failed to create ticket channel: ${err.message}`);
    return interaction.editReply({ content: `❌ Failed to create ticket channel: ${err.message}` });
  }

  // Create ticket in DB
  const ticket = await Ticket.create({
    guildId: guild.id,
    ticketId,
    channelId: channel.id,
    userId: user.id,
    username: user.username,
    categoryId: category?.id ?? null,
    categoryName,
    status: 'open',
  });

  await incrementStat(guild.id, 'totalTickets');
  await ActivityLog.create({
    guildId: guild.id,
    type: 'ticket_open',
    userId: user.id,
    username: user.username,
    channelId: channel.id,
    description: `${user.username} opened ticket #${ticketId}`,
  });

  // Send initial ticket message
  const embed = new EmbedBuilder()
    .setColor(COLORS.CYAN)
    .setTitle(`🎫 Ticket — ${categoryName}`)
    .setDescription(
      `Hello <@${user.id}>! A support team member will be with you shortly.\n\n` +
      `Please describe your issue in detail.`
    )
    .addFields(
      { name: 'Ticket ID', value: ticketId, inline: true },
      { name: 'Category', value: categoryName, inline: true },
      { name: 'Status', value: '🟢 Open', inline: true }
    )
    .setFooter({ text: 'RAVIX Ticket System' })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`ticket_close_${ticket._id}`).setLabel('Close Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
    new ButtonBuilder().setCustomId(`ticket_claim_${ticket._id}`).setLabel('Claim Ticket').setStyle(ButtonStyle.Success).setEmoji('✋')
  );

  const mentions = supportRoles.map((r) => `<@&${r}>`).join(' ');
  await channel.send({ content: `${mentions} <@${user.id}>`, embeds: [embed], components: [row] });

  await interaction.editReply({ content: `✅ Your ticket has been created: <#${channel.id}>` });
}

async function closeTicket(interaction) {
  const ticketDbId = interaction.customId.replace('ticket_close_', '');
  await interaction.deferReply({ ephemeral: true });

  const ticket = await Ticket.findById(ticketDbId);
  if (!ticket || ticket.status !== 'open') {
    return interaction.editReply({ content: '❌ This ticket is already closed.' });
  }

  const { guild, user, channel } = interaction;

  // Check permissions: ticket owner or support
  const settings = await getGuildSettings(guild.id);
  const isOwner = ticket.userId === user.id;
  const isSupport = interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels);

  if (!isOwner && !isSupport) {
    return interaction.editReply({ content: '❌ You do not have permission to close this ticket.' });
  }

  // Save transcript before closing
  try {
    const fetched = await channel.messages.fetch({ limit: 100 });
    const ordered = [...fetched.values()].reverse();
    ticket.messages = ordered.map((m) => ({
      authorId: m.author.id,
      authorUsername: m.author.username,
      content: m.content || (m.embeds.length ? '[Embed]' : ''),
      timestamp: m.createdAt,
    }));
    ticket.transcript = ordered
      .map((m) => `[${m.createdAt.toISOString()}] ${m.author.username}: ${m.content || (m.embeds.length ? '[Embed]' : '')}`)
      .join('\n');
  } catch (err) {
    logger.debug(`Could not capture ticket transcript: ${err.message}`);
  }

  ticket.status = 'closed';
  ticket.closedBy = user.id;
  ticket.closedAt = new Date();
  await ticket.save();

  await ActivityLog.create({
    guildId: guild.id, type: 'ticket_close',
    userId: user.id, username: user.username,
    channelId: channel.id,
    description: `${user.username} closed ticket #${ticket.ticketId}`,
  });

  const closeEmbed = new EmbedBuilder()
    .setColor(COLORS.ERROR)
    .setTitle('🔒 Ticket Closed')
    .setDescription(`Closed by <@${user.id}>`)
    .setTimestamp();

  await interaction.channel.send({ embeds: [closeEmbed] });
  await interaction.editReply({ content: '✅ Ticket closed. Channel will be deleted in 10 seconds.' });

  setTimeout(async () => {
    await interaction.channel.delete('Ticket closed').catch(() => {});
  }, 10_000);
}

async function claimTicket(interaction) {
  const ticketDbId = interaction.customId.replace('ticket_claim_', '');
  await interaction.deferReply({ ephemeral: false });

  const ticket = await Ticket.findById(ticketDbId);
  if (!ticket || ticket.status !== 'open') {
    return interaction.editReply({ content: '❌ Ticket not found or already closed.' });
  }

  if (ticket.claimedBy) {
    return interaction.editReply({ content: `❌ This ticket is already claimed by <@${ticket.claimedBy}>.` });
  }

  const { user, member } = interaction;
  if (!member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    return interaction.editReply({ content: '❌ Only staff with Manage Channels permission can claim tickets.' });
  }

  ticket.claimedBy = user.id;
  ticket.claimedByUsername = user.username;
  await ticket.save();

  const embed = new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle('✋ Ticket Claimed')
    .setDescription(`<@${user.id}> is now handling this ticket.`)
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}
