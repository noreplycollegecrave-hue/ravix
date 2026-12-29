import { SlashCommandBuilder, ChannelType, PermissionsBitField } from 'discord.js';
import { createServerEvent, listUpcomingEvents, cancelServerEvent } from '../../services/community/eventService.js';
import { baseEmbed } from '../../utils/embeds.js';
import { discordTimestamp } from '../../utils/formatters.js';
import { sendError, sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('event')
    .setDescription('Create, list, and cancel scheduled server events')
    .addSubcommand((sub) =>
      sub
        .setName('create')
        .setDescription('Schedule a new server event (Manage Server)')
        .addStringOption((opt) => opt.setName('title').setDescription('Event title').setRequired(true).setMaxLength(150))
        .addStringOption((opt) => opt.setName('datetime_utc').setDescription('ISO UTC time (e.g. 2026-12-31T18:00:00Z)').setRequired(true))
        .addChannelOption((opt) => opt.setName('channel').setDescription('Announcement channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
        .addStringOption((opt) => opt.setName('description').setDescription('Event description').setMaxLength(1500).setRequired(false))
    )
    .addSubcommand((sub) => sub.setName('list').setDescription('List upcoming scheduled events'))
    .addSubcommand((sub) =>
      sub
        .setName('cancel')
        .setDescription('Cancel a scheduled event (Manage Server)')
        .addStringOption((opt) => opt.setName('event_id').setDescription('Event ID').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, member } = interaction;

    if (sub === 'create' || sub === 'cancel') {
      if (!member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        await sendError(interaction, 'Missing Permissions', 'You need **Manage Server** permission to manage events.');
        return;
      }
    }

    if (sub === 'create') {
      const title = interaction.options.getString('title', true);
      const datetimeUtc = interaction.options.getString('datetime_utc', true);
      const channel = interaction.options.getChannel('channel', true);
      const description = interaction.options.getString('description') ?? '';

      try {
        const event = await createServerEvent({
          guildId: guild.id,
          channelId: channel.id,
          creatorId: interaction.user.id,
          title,
          description,
          scheduledAt: datetimeUtc,
        });
        await sendSuccess(
          interaction,
          'Event Scheduled',
          `**${event.title}** (\`${event.eventId}\`)\nStarts ${discordTimestamp(event.scheduledAt, 'F')} (${discordTimestamp(event.scheduledAt, 'R')}) in <#${channel.id}>.`
        );
      } catch (err) {
        await sendError(interaction, 'Invalid Event', err.message);
      }
      return;
    }

    if (sub === 'cancel') {
      const eventId = interaction.options.getString('event_id', true);
      const cancelled = await cancelServerEvent(guild.id, eventId);
      if (!cancelled) {
        await sendError(interaction, 'Not Found', `No scheduled event found with ID \`${eventId}\`.`);
        return;
      }
      await sendSuccess(interaction, 'Event Cancelled', `Event **${cancelled.title}** (\`${eventId}\`) has been cancelled.`);
      return;
    }

    const events = await listUpcomingEvents(guild.id, 10);
    if (events.length === 0) {
      await safeReply(interaction, { embeds: [baseEmbed(COLORS.INFO).setTitle('📅 Upcoming Events').setDescription('No upcoming events scheduled.')] });
      return;
    }

    const lines = events.map(
      (e) => `• **${e.title}** (\`${e.eventId}\`) — ${discordTimestamp(e.scheduledAt, 'F')} in <#${e.channelId}>`
    );
    await safeReply(interaction, { embeds: [baseEmbed(COLORS.CYAN).setTitle('📅 Upcoming Events').setDescription(lines.join('\n'))] });
  },
};
