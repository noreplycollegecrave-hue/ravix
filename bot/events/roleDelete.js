import { recordAuditLog } from '../services/logging/auditLogService.js';

export default {
  name: 'roleDelete',
  async execute(role) {
    if (!role.guild) return;
    await recordAuditLog({
      guild: role.guild,
      guildId: role.guild.id,
      type: 'role_delete',
      targetId: role.id,
      targetName: role.name,
      description: `Role deleted: **${role.name}** (\`${role.id}\`)`,
    });
  },
};
