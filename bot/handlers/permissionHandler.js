// ============================================================
// RAVIX — Centralized Permission Middleware
// ============================================================

import { formatPermissionName } from '../../shared/constants/permissions.js';
import { isConfiguredOwner } from '../../shared/validators/environment.js';

/**
 * Validates command context, owner restriction, user permissions, and bot permissions.
 * Never trusts client-supplied permission data — always reads from Discord interaction objects.
 *
 * Returns { allowed: boolean, reason?: string, title?: string }.
 */
export function checkCommandPermissions(interaction, command, { env = process.env } = {}) {
  if (!command) {
    return { allowed: false, title: 'Unknown Command', reason: 'That command does not exist.' };
  }

  const isGuildOnly = Boolean(command.guildOnly);
  const isOwnerOnly = Boolean(command.ownerOnly);
  const requiredUserPerms = Array.isArray(command.permissions) ? command.permissions : [];
  const requiredBotPerms = Array.isArray(command.botPermissions) ? command.botPermissions : [];

  // Guild-only enforcement
  if (isGuildOnly && !interaction.inGuild?.() && !interaction.guild) {
    return {
      allowed: false,
      title: 'Server Only',
      reason: 'This command can only be used inside a Discord server.',
    };
  }

  // Bot owner-only enforcement
  if (isOwnerOnly) {
    const userId = interaction.user?.id;
    if (!env.BOT_OWNER_ID) {
      return {
        allowed: false,
        title: 'Owner Not Configured',
        reason: 'This command is disabled because `BOT_OWNER_ID` is not configured.',
      };
    }
    if (!isConfiguredOwner(userId, env)) {
      return {
        allowed: false,
        title: 'Owner Only',
        reason: 'This command can only be executed by the bot owner.',
      };
    }
  }

  // User permission checks inside guilds
  if (requiredUserPerms.length > 0 && interaction.guild) {
    const memberPerms = interaction.memberPermissions ?? interaction.member?.permissions;
    if (!memberPerms || typeof memberPerms.has !== 'function') {
      return {
        allowed: false,
        title: 'Permission Check Failed',
        reason: 'Unable to verify your permissions in this server.',
      };
    }

    const missingUser = requiredUserPerms.filter((perm) => !memberPerms.has(perm, true));
    if (missingUser.length > 0) {
      const formatted = missingUser.map(formatPermissionName).join(', ');
      return {
        allowed: false,
        title: 'Missing Permissions',
        reason: `You need the following permission(s) to use this command: **${formatted}**.`,
      };
    }
  }

  // Bot permission checks inside guilds
  if (requiredBotPerms.length > 0 && interaction.guild) {
    const botMember = interaction.guild.members?.me;
    const botPerms = interaction.appPermissions ?? botMember?.permissions;
    if (!botPerms || typeof botPerms.has !== 'function') {
      return {
        allowed: false,
        title: 'Bot Permission Check Failed',
        reason: 'Unable to verify my permissions in this server.',
      };
    }

    const missingBot = requiredBotPerms.filter((perm) => !botPerms.has(perm, true));
    if (missingBot.length > 0) {
      const formatted = missingBot.map(formatPermissionName).join(', ');
      return {
        allowed: false,
        title: 'Missing Bot Permissions',
        reason: `I need the following permission(s) to run this command: **${formatted}**.`,
      };
    }
  }

  return { allowed: true };
}
