import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import Giveaway from '../../database/models/Giveaway.js';
import { COLORS } from '../../shared/constants/index.js';
import { incrementStat } from './guildService.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import logger from '../utils/logger.js';

/**
 * Handle a giveaway entry button press.
 */
export async function handleGiveawayEntry(interaction) {
  const giveawayId = interaction.customId.replace('giveaway_enter_', '');
  await interaction.deferReply({ ephemeral: true });

  const giveaway = await Giveaway.findById(giveawayId);
  if (!giveaway || giveaway.status !== 'active') {
    return interaction.editReply({ content: '❌ This giveaway has ended.' });
  }

  if (new Date() > giveaway.endsAt) {
    return interaction.editReply({ content: '❌ This giveaway has already ended.' });
  }

  const { user, guild } = interaction;

  // Check required role
  if (giveaway.requiredRole) {
    if (!interaction.member.roles.cache.has(giveaway.requiredRole)) {
      const role = guild.roles.cache.get(giveaway.requiredRole);
      return interaction.editReply({ content: `❌ You need the ${role ? `**${role.name}**` : 'required'} role to enter this giveaway.` });
    }
  }

  if (giveaway.participants.includes(user.id)) {
    // Toggle out
    giveaway.participants = giveaway.participants.filter((p) => p !== user.id);
    await giveaway.save();
    await updateGiveawayMessage(guild, giveaway);
    return interaction.editReply({ content: '✅ You have left the giveaway.' });
  }

  giveaway.participants.push(user.id);
  await giveaway.save();

  // Update the giveaway message
  await updateGiveawayMessage(guild, giveaway);

  interaction.editReply({ content: `🎉 You've entered the giveaway for **${giveaway.prize}**! Good luck!` });
}

async function updateGiveawayMessage(guild, giveaway) {
  const channel = guild.channels.cache.get(giveaway.channelId);
  if (channel && giveaway.messageId) {
    const msg = await channel.messages.fetch(giveaway.messageId).catch(() => null);
    if (msg) {
      const updatedEmbed = buildGiveawayEmbed(giveaway);
      await msg.edit({ embeds: [updatedEmbed] }).catch(() => {});
    }
  }
}

const MAX_TIMEOUT_MS = 2_147_483_647; // ~24.8 days

/**
 * Schedules a giveaway to end safely, even if endsAt exceeds setTimeout's max delay.
 */
export function scheduleGiveawayEnd(giveawayId, endsAt, client) {
  const remaining = new Date(endsAt).getTime() - Date.now();
  if (remaining <= 0) {
    endGiveaway(giveawayId, client).catch((err) =>
      logger.error(`Failed to end overdue giveaway ${giveawayId}: ${err.message}`)
    );
    return;
  }

  if (remaining > MAX_TIMEOUT_MS) {
    setTimeout(() => scheduleGiveawayEnd(giveawayId, endsAt, client), MAX_TIMEOUT_MS);
  } else {
    setTimeout(() => {
      endGiveaway(giveawayId, client).catch((err) =>
        logger.error(`Failed to end giveaway ${giveawayId}: ${err.message}`)
      );
    }, remaining);
  }
}

/**
 * Resumes timers for all active giveaways in the database on bot startup.
 */
export async function resumeActiveGiveaways(client) {
  const active = await Giveaway.find({ status: 'active' }).lean();
  for (const g of active) {
    scheduleGiveawayEnd(g._id.toString(), g.endsAt, client);
  }
  if (active.length > 0) {
    logger.info(`🎉 Resumed ${active.length} active giveaway(s)`);
  }
}

/**
 * Creates and posts a new giveaway.
 */
export async function createGiveaway(channel, hostId, giveawayData) {
  const { prize, description, winnerCount, durationMs, requiredRole } = giveawayData;
  const endsAt = new Date(Date.now() + durationMs);

  const giveaway = await Giveaway.create({
    guildId: channel.guild.id,
    channelId: channel.id,
    hostId,
    prize,
    description,
    winnerCount,
    requiredRole: requiredRole || null,
    endsAt,
    status: 'active',
  });

  const embed = buildGiveawayEmbed(giveaway);
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`giveaway_enter_${giveaway._id}`)
      .setLabel('🎉 Enter Giveaway')
      .setStyle(ButtonStyle.Success)
  );

  const msg = await channel.send({ embeds: [embed], components: [row] });
  giveaway.messageId = msg.id;
  await giveaway.save();

  await incrementStat(channel.guild.id, 'totalGiveaways');
  await ActivityLog.create({
    guildId: channel.guild.id, type: 'giveaway_start',
    userId: hostId, channelId: channel.id,
    description: `Giveaway started: ${prize}`,
  });

  // Schedule end
  scheduleGiveawayEnd(giveaway._id.toString(), endsAt, channel.client);

  return giveaway;
}

/**
 * Ends a giveaway and picks winners.
 */
export async function endGiveaway(giveawayId, client) {
  const giveaway = await Giveaway.findById(giveawayId);
  if (!giveaway || giveaway.status !== 'active') return;

  giveaway.status = 'ended';
  giveaway.endedAt = new Date();

  const eligible = [...giveaway.participants];
  const winners = pickWinners(eligible, giveaway.winnerCount);
  giveaway.winners = winners;
  await giveaway.save();

  await ActivityLog.create({
    guildId: giveaway.guildId, type: 'giveaway_end',
    channelId: giveaway.channelId,
    description: `Giveaway ended: ${giveaway.prize}. Winners: ${winners.join(', ') || 'None'}`,
  });

  const guild = client.guilds.cache.get(giveaway.guildId);
  if (!guild) return;

  const channel = guild.channels.cache.get(giveaway.channelId);
  if (!channel) return;

  const msg = giveaway.messageId
    ? await channel.messages.fetch(giveaway.messageId).catch(() => null)
    : null;

  const endEmbed = buildEndedGiveawayEmbed(giveaway);

  if (msg) {
    await msg.edit({ embeds: [endEmbed], components: [] }).catch(() => {});
  }

  if (winners.length === 0) {
    await channel.send('🎉 The giveaway has ended but there were no participants!');
  } else {
    const winnerMentions = winners.map((w) => `<@${w}>`).join(', ');
    await channel.send({
      content: `🎉 Congratulations ${winnerMentions}! You won **${giveaway.prize}**!`,
      embeds: [endEmbed],
    });
  }
}

function pickWinners(participants, count) {
  const shuffled = [...participants].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

function buildGiveawayEmbed(giveaway) {
  const timeLeft = Math.max(0, Math.floor((giveaway.endsAt - Date.now()) / 1000));
  return new EmbedBuilder()
    .setColor(COLORS.PRIMARY)
    .setTitle(`🎉 GIVEAWAY — ${giveaway.prize}`)
    .setDescription(
      (giveaway.description ? `${giveaway.description}\n\n` : '') +
      `**Ends:** <t:${Math.floor(giveaway.endsAt.getTime() / 1000)}:R>\n` +
      `**Winners:** ${giveaway.winnerCount}\n` +
      `**Entries:** ${giveaway.participants.length}\n` +
      (giveaway.requiredRole ? `**Required Role:** <@&${giveaway.requiredRole}>\n` : '') +
      `\nClick the button below to enter!`
    )
    .addFields({ name: 'Hosted by', value: `<@${giveaway.hostId}>`, inline: true })
    .setFooter({ text: 'RAVIX Giveaways • Click to enter!' })
    .setTimestamp(giveaway.endsAt);
}

function buildEndedGiveawayEmbed(giveaway) {
  return new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle(`✅ GIVEAWAY ENDED — ${giveaway.prize}`)
    .setDescription(
      `**Winners:** ${giveaway.winners.length > 0 ? giveaway.winners.map((w) => `<@${w}>`).join(', ') : 'No participants'}\n` +
      `**Entries:** ${giveaway.participants.length}\n` +
      `**Hosted by:** <@${giveaway.hostId}>`
    )
    .setFooter({ text: 'RAVIX Giveaways • Ended' })
    .setTimestamp();
}
