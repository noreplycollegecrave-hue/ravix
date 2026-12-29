// ============================================================
// RAVIX — Guild Access & Bot Verification Middleware
// ============================================================

import axios from 'axios';
import Guild from '../../database/models/Guild.js';
import { sendApiError } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';

const MANAGE_GUILD = BigInt(0x20);
const ADMINISTRATOR = BigInt(0x8);
const guildsCache = new Map();
const CACHE_TTL_MS = 60_000;

/**
 * Validates guild ID format, verifies user authorization server-side against
 * Discord API (never trusting client claims), and confirms RAVIX is installed.
 */
export async function requireGuildAccess(req, res, next) {
  if (!req.isAuthenticated?.() || !req.user?.discordId) {
    return sendApiError(res, 401, 'UNAUTHORIZED', 'Authentication required.');
  }

  const { guildId } = req.params;
  if (!guildId || !/^\d{17,20}$/.test(guildId)) {
    return sendApiError(res, 400, 'INVALID_GUILD_ID', 'A valid Discord guild ID is required.');
  }

  const accessToken = req.session?.discordAccessToken ?? req.session?.accessToken;
  if (!accessToken) {
    return sendApiError(res, 401, 'DISCORD_SESSION_EXPIRED', 'Discord session expired. Please log in again.');
  }

  try {
    const cacheKey = req.user.discordId;
    const cached = guildsCache.get(cacheKey);
    let userGuilds;
    if (cached && Date.now() < cached.expiresAt) {
      userGuilds = cached.data;
    } else {
      const response = await axios.get('https://discord.com/api/users/@me/guilds', {
        headers: { Authorization: `Bearer ${accessToken}` },
        timeout: 10_000,
      });
      userGuilds = response.data || [];
      guildsCache.set(cacheKey, { data: userGuilds, expiresAt: Date.now() + CACHE_TTL_MS });
    }

    const userGuild = userGuilds.find((g) => g.id === guildId);
    if (!userGuild) {
      return sendApiError(res, 403, 'NOT_GUILD_MEMBER', 'You do not have access to this server.');
    }

    const perms = BigInt(userGuild.permissions || '0');
    const isAdmin = Boolean(userGuild.owner || (perms & ADMINISTRATOR));
    const canManage = isAdmin || Boolean(perms & MANAGE_GUILD);

    if (!canManage) {
      return sendApiError(res, 403, 'FORBIDDEN', 'You do not have Manage Server permission in this server.');
    }

    const botGuild = await Guild.findOne({ guildId, isActive: true }).lean();
    if (!botGuild) {
      return sendApiError(res, 404, 'BOT_NOT_INSTALLED', 'RAVIX is not installed in this server.');
    }

    req.guild = userGuild;
    req.botGuild = botGuild;
    req.isGuildAdmin = isAdmin;
    return next();
  } catch (err) {
    if (err.response?.status === 401) {
      return sendApiError(res, 401, 'DISCORD_SESSION_EXPIRED', 'Discord session expired. Please log in again.');
    }
    logger.error({ guildId, err: err.message }, 'Failed to verify guild access');
    return sendApiError(res, 502, 'DISCORD_VERIFY_FAILED', 'Unable to verify server access with Discord.');
  }
}
