// ============================================================
// RAVIX — Permission Utility Helpers
// ============================================================

import {
  PERMISSION_FLAGS,
  formatPermissionName,
} from '../../shared/constants/permissions.js';

/**
 * Checks if a GuildMember has all of the given permissions.
 */
export function hasPermissions(member, perms) {
  if (!member?.permissions) return false;
  return member.permissions.has(perms, true);
}

/**
 * Checks if the bot's role is higher than the target member's highest role.
 */
export function isBotAbove(botMember, target) {
  if (!botMember?.roles || !target?.roles) return false;
  if (target.id === target.guild?.ownerId) return false;
  return botMember.roles.highest.comparePositionTo(target.roles.highest) > 0;
}

/**
 * Checks if the acting moderator's role is higher than the target's highest role.
 */
export function isModeratorAbove(moderator, target) {
  if (!moderator?.roles || !target?.roles) return false;
  if (target.id === target.guild?.ownerId) return false;
  if (moderator.id === moderator.guild?.ownerId) return true;
  return moderator.roles.highest.comparePositionTo(target.roles.highest) > 0;
}

/**
 * Returns a friendly permission name for display.
 */
export function permissionName(perm) {
  return formatPermissionName(perm);
}

export const MANAGE_SERVER_PERMS = [PERMISSION_FLAGS.MANAGE_GUILD];
export const MODERATE_PERMS = [PERMISSION_FLAGS.MODERATE_MEMBERS];
export const BAN_PERMS = [PERMISSION_FLAGS.BAN_MEMBERS];
export const KICK_PERMS = [PERMISSION_FLAGS.KICK_MEMBERS];
export const MANAGE_MESSAGES_PERMS = [PERMISSION_FLAGS.MANAGE_MESSAGES];
export const MANAGE_CHANNELS_PERMS = [PERMISSION_FLAGS.MANAGE_CHANNELS];
export const MANAGE_ROLES_PERMS = [PERMISSION_FLAGS.MANAGE_ROLES];
export const ADMINISTRATOR_PERMS = [PERMISSION_FLAGS.ADMINISTRATOR];
