import { recordAuditLog } from '../services/logging/auditLogService.js';

export default {
  name: 'channelCreate',
  async execute(channel) {
    if (!channel.guild) return;
    await recordAuditLog({
      guild: channel.guild,
      guildId: channel.guild.id,
      type: 'channel_create',
      channelId: channel.id,
      description: `Channel created: **#${channel.name}** (\`${channel.id}\`)`,
    });
  },
};
