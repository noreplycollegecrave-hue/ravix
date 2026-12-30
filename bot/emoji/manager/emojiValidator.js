// ============================================================
// RAVIX Smart Emoji Engine — Security & Format Validator
// ============================================================

import fs from 'node:fs';
import path from 'node:path';

export const MAX_DISCORD_EMOJI_BYTES = 256 * 1024; // 256 KB
export const ALLOWED_EXTENSIONS = new Set(['.gif', '.png', '.webp']);
export const EMOJI_NAME_REGEX = /^[a-zA-Z0-9_]{2,32}$/;

// Discord guild emoji slot limits by boost tier
export const TIER_EMOJI_LIMITS = {
  0: 50,
  1: 100,
  2: 150,
  3: 250,
};

export function validateEmojiName(name) {
  if (typeof name !== 'string' || !EMOJI_NAME_REGEX.test(name)) {
    return { valid: false, reason: 'Emoji name must be 2–32 characters (letters, numbers, underscores only).' };
  }
  return { valid: true };
}

export const APPROVED_ASSET_ROOTS = [
  path.resolve(process.cwd(), 'assets/emojis'),
  path.resolve(process.cwd(), 'bot/emoji/assets'),
];

export function validateAssetPath(filePath, allowedRoot = null) {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    return { valid: false, reason: 'Asset path is required.' };
  }

  const roots = allowedRoot ? [path.resolve(allowedRoot)] : APPROVED_ASSET_ROOTS;
  const resolvedPath = path.resolve(process.cwd(), filePath);

  if (!roots.some((root) => resolvedPath.startsWith(root + path.sep))) {
    return { valid: false, reason: 'Asset path is outside the approved emoji asset directories.' };
  }

  const ext = path.extname(resolvedPath).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { valid: false, reason: `Unsupported format "${ext}". Allowed: .gif, .png, .webp.` };
  }

  if (!fs.existsSync(resolvedPath)) {
    return { valid: false, reason: 'Emoji asset file does not exist.' };
  }

  const stat = fs.statSync(resolvedPath);
  if (stat.size <= 0) {
    return { valid: false, reason: 'Emoji asset file is empty.' };
  }
  if (stat.size > MAX_DISCORD_EMOJI_BYTES) {
    return {
      valid: false,
      reason: `Asset exceeds Discord's 256 KB limit (${(stat.size / 1024).toFixed(1)} KB).`,
    };
  }

  return {
    valid: true,
    resolvedPath,
    sizeBytes: stat.size,
    animated: ext === '.gif',
  };
}

export function getGuildEmojiCapacity(guild, existingEmojis = []) {
  const limit = TIER_EMOJI_LIMITS[guild?.premiumTier ?? 0] ?? 50;
  let staticUsed = 0;
  let animatedUsed = 0;
  for (const e of existingEmojis) {
    if (e.animated) animatedUsed += 1;
    else staticUsed += 1;
  }
  return {
    limit,
    staticUsed,
    animatedUsed,
    staticRemaining: Math.max(0, limit - staticUsed),
    animatedRemaining: Math.max(0, limit - animatedUsed),
  };
}
