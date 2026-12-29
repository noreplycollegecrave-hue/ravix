// ============================================================
// RAVIX — Guild Create Event
// ============================================================

import { ensureGuild } from '../services/guildService.js';
import { infoEmbed } from '../utils/embeds.js';
import logger from '../utils/logger.js';

export default {
  name: 'guildCreate',
  async execute(guild) {
    logger.info(
      { guildId: guild.id, guildName: guild.name, memberCount: guild.memberCount },
      'Joined new guild'
    );

    try {
      await ensureGuild(guild);
      logger.info({ guildId: guild.id }, 'Guild registered with default settings');
    } catch (err) {
      logger.error({ guildId: guild.id, err: err.message }, 'Failed to register guild');
    }

    const channel =
      guild.systemChannel ??
      guild.channels.cache.find(
        (c) => c.isTextBased() && c.permissionsFor(guild.members.me)?.has('SendMessages')
      );

    if (!channel) return;

    const embed = infoEmbed(
      'Thanks for inviting RAVIX!',
      `Hey **${guild.name}**! I'm **RAVIX**, your gaming & server management bot.\n\n` +
        `Use \`/help\` to explore available commands.\n\n` +
        `*Play Together. Level Up Together.*`
    );

    try {
      await channel.send({ embeds: [embed] });
    } catch (err) {
      logger.debug({ guildId: guild.id, err: err.message }, 'Could not send guild welcome embed');
    }
  },
};
