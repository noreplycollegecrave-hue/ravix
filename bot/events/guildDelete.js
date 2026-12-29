// ============================================================
// RAVIX — Guild Delete Event
// ============================================================

import { deactivateGuild } from '../services/guildService.js';
import logger from '../utils/logger.js';

export default {
  name: 'guildDelete',
  async execute(guild) {
    logger.info(
      { guildId: guild.id, guildName: guild.name },
      'Removed from guild — marking inactive (data preserved)'
    );

    try {
      await deactivateGuild(guild.id);
    } catch (err) {
      logger.error({ guildId: guild.id, err: err.message }, 'Failed to deactivate guild');
    }
  },
};
