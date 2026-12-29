import { recordAuditLog } from '../services/logging/auditLogService.js';

export default {
  name: 'channelDelete',
  async execute(channel) {
    if (!channel.guild) return;
    await recordAuditLog({
      guild: channel.guild,
      guildId: channel.guild.id,
      type: 'channel_delete',
      channelId: channel.id,
      description: `Channel deleted: **#${channel.name}** (\`${channel.id}\`)`,
    });
  },
};
