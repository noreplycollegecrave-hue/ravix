// ============================================================
// RAVIX — Permission Constants & Metadata
// ============================================================

import { PermissionsBitField } from 'discord.js';

export const PERMISSION_FLAGS = Object.freeze({
  ADMINISTRATOR: PermissionsBitField.Flags.Administrator,
  MANAGE_GUILD: PermissionsBitField.Flags.ManageGuild,
  MANAGE_MESSAGES: PermissionsBitField.Flags.ManageMessages,
  MODERATE_MEMBERS: PermissionsBitField.Flags.ModerateMembers,
  MANAGE_ROLES: PermissionsBitField.Flags.ManageRoles,
  MANAGE_CHANNELS: PermissionsBitField.Flags.ManageChannels,
  BAN_MEMBERS: PermissionsBitField.Flags.BanMembers,
  KICK_MEMBERS: PermissionsBitField.Flags.KickMembers,
  SEND_MESSAGES: PermissionsBitField.Flags.SendMessages,
  EMBED_LINKS: PermissionsBitField.Flags.EmbedLinks,
  VIEW_CHANNEL: PermissionsBitField.Flags.ViewChannel,
  READ_MESSAGE_HISTORY: PermissionsBitField.Flags.ReadMessageHistory,
});

export const PERMISSION_LABELS = Object.freeze({
  Administrator: 'Administrator',
  ManageGuild: 'Manage Server',
  ManageMessages: 'Manage Messages',
  ModerateMembers: 'Moderate Members',
  ManageRoles: 'Manage Roles',
  ManageChannels: 'Manage Channels',
  BanMembers: 'Ban Members',
  KickMembers: 'Kick Members',
  SendMessages: 'Send Messages',
  EmbedLinks: 'Embed Links',
  ViewChannel: 'View Channel',
  ReadMessageHistory: 'Read Message History',
});

/**
 * Recommended least-privilege bot permissions for Discord invites.
 */
export const DEFAULT_BOT_PERMISSIONS = [
  PERMISSION_FLAGS.VIEW_CHANNEL,
  PERMISSION_FLAGS.SEND_MESSAGES,
  PERMISSION_FLAGS.EMBED_LINKS,
  PERMISSION_FLAGS.READ_MESSAGE_HISTORY,
  PERMISSION_FLAGS.MANAGE_MESSAGES,
  PERMISSION_FLAGS.MANAGE_ROLES,
  PERMISSION_FLAGS.MANAGE_CHANNELS,
  PERMISSION_FLAGS.MODERATE_MEMBERS,
  PERMISSION_FLAGS.KICK_MEMBERS,
  PERMISSION_FLAGS.BAN_MEMBERS,
];

/**
 * Format a permission flag name or bigint into a readable label.
 */
export function formatPermissionName(perm) {
  if (typeof perm === 'string') {
    return PERMISSION_LABELS[perm] || perm.replace(/([A-Z])/g, ' $1').trim();
  }
  const bitfield = new PermissionsBitField(perm);
  const names = bitfield.toArray();
  if (names.length === 0) return 'Unknown Permission';
  return names.map((n) => PERMISSION_LABELS[n] || n.replace(/([A-Z])/g, ' $1').trim()).join(', ');
}
