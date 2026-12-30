// ============================================================
// RAVIX Smart Emoji Engine — Service & Fallback Resolver
// ============================================================

import { EMOJIS } from '../../../shared/constants/emojis.js';
import GuildEmoji from '../../../database/models/GuildEmoji.js';
import { EMOJI_ASSET_METADATA, findAssetMetadata } from '../registry/emojiMetadata.js';

const guildEmojiCache = new Map(); // key: `${guildId}:${keyOrName}` -> formatted

export function formatEmoji({ id, name, animated = false }) {
  if (!id || !name) return null;
  return animated ? `<a:${name}:${id}>` : `<:${name}:${id}>`;
}

export function clearEmojiCache(guildId = null) {
  if (!guildId) {
    guildEmojiCache.clear();
    return;
  }
  const prefix = `${guildId}:`;
  for (const k of guildEmojiCache.keys()) {
    if (k.startsWith(prefix)) guildEmojiCache.delete(k);
  }
}

export const emojiService = {
  getFallback(key) {
    const upper = String(key || '').toUpperCase();
    return EMOJIS[upper] ?? findAssetMetadata(key)?.fallback ?? '';
  },

  getAsset(nameOrKey) {
    return findAssetMetadata(nameOrKey);
  },

  getFormatted(key, guildId = null) {
    if (guildId) {
      const cached = guildEmojiCache.get(`${guildId}:${String(key).toUpperCase()}`);
      if (cached) return cached;
    }
    return this.getFallback(key);
  },

  /**
   * Synchronizes all actual custom emojis from a Discord guild into MongoDB.
   */
  async sync(guild) {
    const fetched = await guild.emojis.fetch();
    const list = [...fetched.values()];
    const now = new Date();
    let syncedCount = 0;

    clearEmojiCache(guild.id);

    for (const e of list) {
      const meta = findAssetMetadata(e.name);
      const formatted = formatEmoji({ id: e.id, name: e.name, animated: Boolean(e.animated) });
      if (meta) {
        guildEmojiCache.set(`${guild.id}:${meta.key}`, formatted);
      }

      await GuildEmoji.findOneAndUpdate(
        { guildId: guild.id, name: e.name },
        {
          $set: {
            registryKey: meta?.key ?? null,
            emojiId: e.id,
            animated: Boolean(e.animated),
            available: e.available !== false,
            assetPath: meta?.file ?? null,
            source: meta ? 'generated' : 'synced',
            status: 'uploaded',
            lastSyncedAt: now,
          },
        },
        { upsert: true }
      );
      syncedCount += 1;
    }

    return { syncedCount, totalInGuild: list.length };
  },

  /**
   * Returns local generated RAVIX assets missing from the target guild.
   */
  async findMissing(guild) {
    const fetched = await guild.emojis.fetch();
    const existingNames = new Set([...fetched.values()].map((e) => e.name.toLowerCase()));
    return EMOJI_ASSET_METADATA.filter((m) => !existingNames.has(m.name.toLowerCase()));
  },
};
