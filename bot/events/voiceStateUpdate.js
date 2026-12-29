import GuildSettings from '../../database/models/GuildSettings.js';
import { createTemporaryVoiceChannel, cleanupIfEmpty } from '../services/voice/temporaryVoiceService.js';
import logger from '../utils/logger.js';

export default {
  name: 'voiceStateUpdate',
  async execute(oldState, newState) {
    const guild = newState.guild || oldState.guild;
    if (!guild) return;

    try {
      // Cleanup old temporary room if it became empty
      if (oldState.channelId && oldState.channelId !== newState.channelId) {
        await cleanupIfEmpty(guild, oldState.channelId);
      }

      // Join-to-create trigger
      if (newState.channelId && newState.member && !newState.member.user.bot) {
        const settings = await GuildSettings.findOne({ guildId: guild.id }).select('joinToCreate').lean();
        if (settings?.joinToCreate?.enabled && settings.joinToCreate.channelId === newState.channelId) {
          await createTemporaryVoiceChannel({
            guild,
            member: newState.member,
            categoryId: settings.joinToCreate.categoryId,
          });
        }
      }
    } catch (err) {
      logger.error({ guildId: guild.id, err: err.message }, 'voiceStateUpdate error');
    }
  },
};
