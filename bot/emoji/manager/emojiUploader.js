// ============================================================
// RAVIX Smart Emoji Engine — Permission-Checked Guild Uploader
// ============================================================

import { PermissionsBitField } from 'discord.js';
import { getGuildEmojiCapacity, validateAssetPath, validateEmojiName } from './emojiValidator.js';
import GuildEmoji from '../../../database/models/GuildEmoji.js';

/**
 * Checks whether the bot member can manage guild emojis.
 */
export function botCanManageEmojis(guild) {
  const me = guild?.members?.me;
  if (!me?.permissions) return false;
  return (
    me.permissions.has(PermissionsBitField.Flags.ManageGuildExpressions) ||
    me.permissions.has(PermissionsBitField.Flags.Administrator)
  );
}

/**
 * Uploads a validated local emoji asset to a guild and persists the real Discord ID.
 * Never deletes existing emojis automatically and never fabricates IDs.
 */
export async function uploadGuildEmoji({
  guild,
  name,
  assetPath,
  registryKey = null,
  reason = 'RAVIX approved emoji upload',
  persist = true,
}) {
  if (!guild) {
    return { ok: false, code: 'NO_GUILD', reason: 'Bot is not in the target guild.' };
  }

  const nameCheck = validateEmojiName(name);
  if (!nameCheck.valid) {
    return { ok: false, code: 'INVALID_NAME', reason: nameCheck.reason };
  }

  if (!botCanManageEmojis(guild)) {
    return {
      ok: false,
      code: 'MISSING_BOT_PERMISSION',
      reason: 'Bot requires Manage Expressions (or Administrator) permission to upload emojis.',
    };
  }

  const assetCheck = validateAssetPath(assetPath);
  if (!assetCheck.valid) {
    return { ok: false, code: 'INVALID_ASSET', reason: assetCheck.reason };
  }

  const fetched = await guild.emojis.fetch();
  const existing = [...fetched.values()];
  const already = existing.find((e) => e.name.toLowerCase() === name.toLowerCase());
  if (already) {
    return {
      ok: true,
      alreadyExists: true,
      emoji: already,
      formatted: already.animated ? `<a:${already.name}:${already.id}>` : `<:${already.name}:${already.id}>`,
    };
  }

  const capacity = getGuildEmojiCapacity(guild, existing);
  if (assetCheck.animated && capacity.animatedRemaining <= 0) {
    return {
      ok: false,
      code: 'CAPACITY_FULL',
      reason: `Animated emoji slots are full (${capacity.animatedUsed}/${capacity.limit}).`,
    };
  }
  if (!assetCheck.animated && capacity.staticRemaining <= 0) {
    return {
      ok: false,
      code: 'CAPACITY_FULL',
      reason: `Static emoji slots are full (${capacity.staticUsed}/${capacity.limit}).`,
    };
  }

  const created = await guild.emojis.create({
    attachment: assetCheck.resolvedPath,
    name,
    reason,
  });

  if (persist) {
    await GuildEmoji.findOneAndUpdate(
      { guildId: guild.id, name: created.name },
      {
        $set: {
          registryKey,
          emojiId: created.id,
          animated: Boolean(created.animated),
          available: created.available !== false,
          assetPath,
          source: 'generated',
          status: 'uploaded',
          uploadedAt: new Date(),
          lastSyncedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );
  }

  return {
    ok: true,
    alreadyExists: false,
    emoji: created,
    formatted: created.animated ? `<a:${created.name}:${created.id}>` : `<:${created.name}:${created.id}>`,
  };
}
