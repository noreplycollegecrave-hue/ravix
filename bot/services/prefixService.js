// ============================================================
// RAVIX — Dynamic Per-Server Prefix Service & Cache
// ============================================================
// NOTE: Cache is stored in memory for single-instance deployments.
// When running multiple bot processes/shards, introduce distributed
// cache invalidation (e.g. Redis pub/sub).

import { PermissionsBitField } from 'discord.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import logger from '../utils/logger.js';

export const DEFAULT_PREFIX = '!';
export const MAX_PREFIX_LENGTH = 5;
const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 5_000;

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\uFEFF]/;
const MENTION_REGEX = /<[@#][!&]?\d*>|@everyone|@here/i;
const DISALLOWED_FORMAT_REGEX = /[`\\]/;

/** @type {Map<string, { prefix: string, expiresAt: number }>} */
const prefixCache = new Map();

/**
 * Validates a candidate server prefix strictly.
 * Returns { valid: boolean, prefix?: string, error?: string }.
 */
export function validatePrefix(rawPrefix) {
  if (typeof rawPrefix !== 'string') {
    return { valid: false, error: 'Prefix must be a text string.' };
  }

  if (rawPrefix.length === 0) {
    return { valid: false, error: 'Prefix cannot be empty.' };
  }

  if (/\s/.test(rawPrefix)) {
    return { valid: false, error: 'Prefix cannot contain whitespace.' };
  }

  if (rawPrefix.length > MAX_PREFIX_LENGTH) {
    return { valid: false, error: `Prefix cannot exceed ${MAX_PREFIX_LENGTH} characters.` };
  }

  if (CONTROL_CHAR_REGEX.test(rawPrefix)) {
    return { valid: false, error: 'Prefix cannot contain control or invisible characters.' };
  }

  if (MENTION_REGEX.test(rawPrefix)) {
    return { valid: false, error: 'Prefix cannot contain mentions.' };
  }

  if (rawPrefix.startsWith('/')) {
    return { valid: false, error: 'Prefix cannot start with "/" because it conflicts with Discord slash commands.' };
  }

  if (DISALLOWED_FORMAT_REGEX.test(rawPrefix)) {
    return { valid: false, error: 'Prefix cannot contain backticks or backslashes.' };
  }

  return { valid: true, prefix: rawPrefix };
}

/**
 * Runtime authorization for changing/resetting prefix.
 * Strictly allows ONLY the Discord guild owner or members with Administrator permission.
 * Does NOT allow ManageGuild alone.
 */
export function canManagePrefix({ guild, member, userId }) {
  if (!guild) {
    return { allowed: false, reason: 'This command can only be used inside a server.' };
  }

  const actorId = userId ?? member?.id;
  if (actorId && guild.ownerId && String(actorId) === String(guild.ownerId)) {
    return { allowed: true };
  }

  const perms = member?.permissions;
  if (perms && typeof perms.has === 'function' && perms.has(PermissionsBitField.Flags.Administrator, false)) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: 'Only the **server owner** or members with **Administrator** permission can change the prefix.',
  };
}

function cacheSet(guildId, prefix, ttlMs = DEFAULT_CACHE_TTL_MS) {
  if (!prefixCache.has(guildId) && prefixCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = prefixCache.keys().next().value;
    if (oldestKey !== undefined) prefixCache.delete(oldestKey);
  }
  prefixCache.set(guildId, { prefix, expiresAt: Date.now() + ttlMs });
}

export function invalidateGuildPrefix(guildId) {
  prefixCache.delete(guildId);
}

export function clearPrefixCache() {
  prefixCache.clear();
}

/**
 * Reads the configured prefix for a guild (cached, falling back safely to DEFAULT_PREFIX on DB error).
 */
export async function getGuildPrefix(guildId, { now = Date.now(), ttlMs = DEFAULT_CACHE_TTL_MS } = {}) {
  if (!guildId) return DEFAULT_PREFIX;

  const cached = prefixCache.get(guildId);
  if (cached && now < cached.expiresAt) {
    return cached.prefix;
  }

  try {
    const settings = await GuildSettings.findOne({ guildId }).select('prefix').lean();
    const raw = settings?.prefix;
    const prefix = raw && validatePrefix(raw).valid ? raw : DEFAULT_PREFIX;
    cacheSet(guildId, prefix, ttlMs);
    return prefix;
  } catch (err) {
    logger.warn({ guildId, err: err.message }, 'Failed to load guild prefix from DB — falling back to default');
    return DEFAULT_PREFIX;
  }
}

/**
 * Validates and persists a new prefix for a guild without overwriting other settings.
 * Invalidates and refreshes the cache immediately after DB success.
 */
export async function setGuildPrefix(guildId, rawPrefix) {
  if (!guildId) {
    throw new Error('Guild ID is required.');
  }

  const check = validatePrefix(rawPrefix);
  if (!check.valid) {
    const err = new Error(check.error);
    err.isValidationError = true;
    throw err;
  }

  await GuildSettings.findOneAndUpdate(
    { guildId },
    { $set: { prefix: check.prefix } },
    { upsert: true, new: true }
  );

  invalidateGuildPrefix(guildId);
  cacheSet(guildId, check.prefix);
  return check.prefix;
}

/**
 * Resets a guild prefix back to DEFAULT_PREFIX.
 */
export async function resetGuildPrefix(guildId) {
  return setGuildPrefix(guildId, DEFAULT_PREFIX);
}
