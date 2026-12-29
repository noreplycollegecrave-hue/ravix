// ============================================================
// RAVIX — Ready Event
// ============================================================

import { ActivityType } from 'discord.js';
import { markBotReady } from '../core/client.js';
import { ensureGuild } from '../services/guildService.js';
import { resumeActiveGiveaways } from '../services/giveawayService.js';
import { startSessionExpiryJob } from '../games/managers/gameManager.js';
import { registerJobHandler, startJobScheduler } from '../services/jobs/schedulerService.js';
import { endLockdown } from '../services/moderation/lockdownService.js';
import ServerEvent from '../../database/models/ServerEvent.js';
import { baseEmbed } from '../utils/embeds.js';
import { COLORS } from '../../shared/constants/colors.js';
import logger from '../utils/logger.js';

const ACTIVITIES = [
  { name: 'Play Together. Level Up Together.', type: ActivityType.Playing },
  { name: '/help for commands', type: ActivityType.Listening },
  { name: 'with cyber foxes 🦊', type: ActivityType.Playing },
];

export default {
  name: 'clientReady',
  once: true,
  async execute(client) {
    markBotReady(client);

    logger.info(
      {
        username: client.user.tag,
        botId: client.user.id,
        guildCount: client.guilds.cache.size,
      },
      'RAVIX is online and ready'
    );

    // Ensure all connected guilds exist in MongoDB without overwriting settings
    for (const guild of client.guilds.cache.values()) {
      try {
        await ensureGuild(guild);
      } catch (err) {
        logger.error({ guildId: guild.id, err: err.message }, 'Failed to register guild on ready');
      }
    }

    // Resume persisted active giveaways if present
    try {
      await resumeActiveGiveaways(client);
    } catch (err) {
      logger.error({ err: err.message }, 'Failed to resume active giveaways');
    }

    // Start durable game session expiry sweep (recovers after bot restarts)
    startSessionExpiryJob();

    // Register & start persistent MongoDB-backed background job scheduler
    registerJobHandler('lockdown_expire', async (job, c) => {
      const guild = c.guilds.cache.get(job.guildId);
      if (guild) {
        await endLockdown(guild, 'Temporary lockdown expired');
      }
    });
    registerJobHandler('event_reminder', async (job, c) => {
      const guild = c.guilds.cache.get(job.guildId);
      if (!guild) return;
      const channel = guild.channels.cache.get(job.payload?.channelId);
      if (!channel?.isTextBased?.()) return;
      await channel.send({
        embeds: [
          baseEmbed(COLORS.CYAN)
            .setTitle(`⏰ Event Reminder: ${job.payload?.title ?? 'Upcoming Event'}`)
            .setDescription('This scheduled event is starting soon!'),
        ],
      }).catch(() => {});
      await ServerEvent.updateOne(
        { eventId: job.payload?.eventId },
        { $set: { reminderSent: true } }
      );
    });
    startJobScheduler(client);

    // Set initial activity & rotate safely
    let activityIndex = 0;
    client.user.setPresence({
      activities: [ACTIVITIES[activityIndex]],
      status: 'online',
    });

    const interval = setInterval(() => {
      activityIndex = (activityIndex + 1) % ACTIVITIES.length;
      client.user?.setActivity(ACTIVITIES[activityIndex]);
    }, 5 * 60 * 1000);

    if (typeof interval.unref === 'function') {
      interval.unref();
    }
  },
};
