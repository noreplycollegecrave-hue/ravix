// ============================================================
// RAVIX UI — Centralized Emoji Registry & Helper API
// Single source of truth backed by shared/constants/emojis.js
// ============================================================

import {
  EMOJIS,
  EMOJI_FALLBACKS,
  MEDAL_EMOJIS,
  STICKERS,
  getEmoji as getBaseEmoji,
  getStickerArray,
} from '../../../shared/constants/emojis.js';
import { EMOJI_ASSET_METADATA, findAssetMetadata } from '../../emoji/registry/emojiMetadata.js';

const CUSTOM_EMOJI_RE = /^<(a?):([a-zA-Z0-9_]+):(\d+)>$/;

/**
 * Parsed structured registry mapping every EMOJIS key to its real Discord
 * metadata (name, id, animated, format, fallback, asset).
 */
export const EMOJI_REGISTRY = Object.freeze(
  Object.fromEntries(
    Object.entries(EMOJIS).map(([key, value]) => {
      const m = typeof value === 'string' ? value.match(CUSTOM_EMOJI_RE) : null;
      const meta = findAssetMetadata(key);
      return [
        key,
        Object.freeze({
          key,
          name: m ? m[2] : (meta?.name ?? key.toLowerCase()),
          id: m ? m[3] : null,
          animated: m ? m[1] === 'a' : Boolean(meta?.animated),
          format: value,
          fallback: EMOJI_FALLBACKS[key] ?? value,
          asset: meta?.file ?? null,
          uploaded: Boolean(m),
        }),
      ];
    })
  )
);

export function getEmoji(name, fallback = '') {
  const key = String(name || '').toUpperCase();
  return getBaseEmoji(key, fallback);
}

export function getEmojiId(name) {
  const key = String(name || '').toUpperCase();
  return EMOJI_REGISTRY[key]?.id ?? null;
}

export function getEmojiFormat(name) {
  const key = String(name || '').toUpperCase();
  const entry = EMOJI_REGISTRY[key];
  if (!entry) return '';
  if (entry.id) {
    return entry.animated ? `<a:${entry.name}:${entry.id}>` : `<:${entry.name}:${entry.id}>`;
  }
  return entry.fallback;
}

export function getEmojiAsset(name) {
  const meta = findAssetMetadata(name);
  return meta?.file ?? null;
}

export function isEmojiAvailable(name) {
  const key = String(name || '').toUpperCase();
  return Boolean(EMOJI_REGISTRY[key]?.id);
}

export {
  EMOJIS,
  EMOJI_FALLBACKS,
  EMOJI_ASSET_METADATA,
  MEDAL_EMOJIS,
  STICKERS,
  getStickerArray,
};
