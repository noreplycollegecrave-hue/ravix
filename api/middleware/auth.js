import axios from 'axios';
import logger from '../../bot/utils/logger.js';

const guildsCache = new Map();
const inFlightRequests = new Map();
const CACHE_TTL_MS = 5 * 60_000;

async function fetchUserGuildsCached(cacheKey, accessToken) {
  const cached = guildsCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) return cached.data;

  // Deduplicate simultaneous parallel requests so React StrictMode never triggers 429
  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  const promise = axios
    .get('https://discord.com/api/users/@me/guilds', {
      headers: { Authorization: `Bearer ${accessToken}` },
      timeout: 10_000,
    })
    .then((res) => {
      guildsCache.set(cacheKey, { data: res.data, expiresAt: Date.now() + CACHE_TTL_MS });
      return res.data;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  inFlightRequests.set(cacheKey, promise);
  return promise;
}

/**
 * Requires the user to be authenticated.
 */
export function requireAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'Authentication required' });
}

/**
 * Requires the authenticated user to have management access to the target guild.
 * Fetches guilds from Discord API and validates ManageGuild permission.
 * Never trusts the guild permission info submitted by the client.
 */
export async function requireGuildAccess(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { guildId } = req.params;
  if (!guildId) {
    return res.status(400).json({ error: 'Guild ID required' });
  }

  try {
    const accessToken = req.session?.discordAccessToken || req.session?.accessToken;
    if (!accessToken) {
      return res.status(401).json({ error: 'Discord session expired, please log in again' });
    }
    // Fetch the user's guilds from Discord (cached 60s to avoid 429 rate limits)
    const cacheKey = req.user?.discordId || accessToken.slice(-16);
    const guilds = await fetchUserGuildsCached(cacheKey, accessToken);
    const guild = guilds.find((g) => g.id === guildId);

    if (!guild) {
      return res.status(403).json({ error: 'You are not a member of this server' });
    }

    // Check ManageGuild (0x20) permission
    const permissions = BigInt(guild.permissions);
    const MANAGE_GUILD = BigInt(0x20);
    const ADMINISTRATOR = BigInt(0x8);

    if (!(permissions & MANAGE_GUILD) && !(permissions & ADMINISTRATOR)) {
      return res.status(403).json({ error: 'You do not have Manage Server permission in this guild' });
    }

    req.guild = guild;
    next();
  } catch (err) {
    logger.error(`Guild access check failed: ${err.message}`);
    // If Discord API fails, fall through gracefully
    if (err.response?.status === 401) {
      return res.status(401).json({ error: 'Discord session expired, please log in again' });
    }
    res.status(500).json({ error: 'Failed to verify guild access' });
  }
}

/**
 * Stores the Discord access token on the session after OAuth callback.
 */
export function storeAccessToken(accessToken) {
  return (req, res, next) => {
    req.session.accessToken = accessToken;
    next();
  };
}
