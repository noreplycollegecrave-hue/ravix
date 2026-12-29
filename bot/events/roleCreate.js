import { recordAuditLog } from '../services/logging/auditLogService.js';

export default {
  name: 'roleCreate',
  async execute(role) {
    if (!role.guild) return;
    await recordAuditLog({
      guild: role.guild,
      guildId: role.guild.id,
      type: 'role_create',
      targetId: role.id,
      targetName: role.name,
      description: `Role created: **${role.name}** (\`${role.id}\`)`,
    });
  },
};
