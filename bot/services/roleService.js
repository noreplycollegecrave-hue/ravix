import logger from '../utils/logger.js';

/**
 * Handles role button presses (reaction roles).
 * Custom ID format: role_toggle_<roleId>
 */
export async function handleRoleButton(interaction) {
  const roleId = interaction.customId.replace('role_toggle_', '').replace('role_', '');
  const { guild, member } = interaction;

  await interaction.deferReply({ ephemeral: true });

  const role = guild.roles.cache.get(roleId);
  if (!role) {
    return interaction.editReply({ content: '❌ Role not found.' });
  }

  // Check bot can manage role
  if (role.position >= guild.members.me.roles.highest.position) {
    return interaction.editReply({ content: "❌ I can't manage that role (it's above my highest role)." });
  }

  try {
    if (member.roles.cache.has(roleId)) {
      await member.roles.remove(role, 'Self-assigned role toggle');
      await interaction.editReply({ content: `✅ Removed role **${role.name}**.` });
    } else {
      await member.roles.add(role, 'Self-assigned role toggle');
      await interaction.editReply({ content: `✅ Gave you role **${role.name}**.` });
    }
  } catch (err) {
    logger.error(`Role toggle error: ${err.message}`);
    await interaction.editReply({ content: `❌ Failed to toggle role: ${err.message}` });
  }
}
