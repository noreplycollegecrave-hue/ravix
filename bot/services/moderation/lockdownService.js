// ============================================================
// RAVIX — Server Lockdown & Recovery Service
// ============================================================

import { PermissionsBitField } from 'discord.js';
import logger from '../../utils/logger.js';

// Stores original @everyone SendMessages overwrite per guild:channel so unlock restores cleanly
const lockdownStates = new Map(); // guildId -> { startedAt, expiresAt, channels: Map<channelId, boolean|null> }

export function isGuildLockedDown(guildId) {
  const state = lockdownStates.get(guildId);
  if (!state) return false;
  if (state.expiresAt && Date.now() >= state.expiresAt) {
    return false;
  }
  return true;
}

export function getLockdownState(guildId) {
  return lockdownStates.get(guildId) ?? null;
}

export async function startLockdown(guild, { channelIds = [], durationMs = null, reason = 'Security lockdown' } = {}) {
  if (isGuildLockedDown(guild.id)) {
    return { started: false, reason: 'Server is already in lockdown.' };
  }

  const targets =
    channelIds.length > 0
      ? channelIds.map((id) => guild.channels.cache.get(id)).filter(Boolean)
      : [...guild.channels.cache.values()].filter((c) => c.isTextBased?.() && c.permissionOverwrites);

  const savedOverwrites = new Map();
  let lockedCount = 0;

  for (const channel of targets) {
    try {
      const everyoneOverwrite = channel.permissionOverwrites.cache.get(guild.id);
      const prevAllow = everyoneOverwrite?.allow?.has(PermissionsBitField.Flags.SendMessages) ?? false;
      const prevDeny = everyoneOverwrite?.deny?.has(PermissionsBitField.Flags.SendMessages) ?? false;
      savedOverwrites.set(channel.id, prevDeny ? false : prevAllow ? true : null);

      await channel.permissionOverwrites.edit(
        guild.id,
        { SendMessages: false },
        { reason }
      );
      lockedCount++;
    } catch (err) {
      logger.debug({ guildId: guild.id, channelId: channel.id, err: err.message }, 'Skipped channel during lockdown');
    }
  }

  const state = {
    startedAt: Date.now(),
    expiresAt: durationMs ? Date.now() + durationMs : null,
    channels: savedOverwrites,
    reason,
  };
  lockdownStates.set(guild.id, state);

  return { started: true, lockedCount, expiresAt: state.expiresAt };
}

export async function endLockdown(guild, reason = 'Lockdown lifted') {
  const state = lockdownStates.get(guild.id);
  if (!state) {
    return { ended: false, reason: 'Server is not currently in lockdown.' };
  }

  let restoredCount = 0;
  for (const [channelId, previousSendState] of state.channels.entries()) {
    const channel = guild.channels.cache.get(channelId);
    if (!channel?.permissionOverwrites) continue;
    try {
      await channel.permissionOverwrites.edit(
        guild.id,
        { SendMessages: previousSendState },
        { reason }
      );
      restoredCount++;
    } catch (err) {
      logger.debug({ guildId: guild.id, channelId, err: err.message }, 'Failed restoring channel after lockdown');
    }
  }

  lockdownStates.delete(guild.id);
  return { ended: true, restoredCount };
}

export function resetLockdownState(guildId = null) {
  if (guildId) lockdownStates.delete(guildId);
  else lockdownStates.clear();
}
