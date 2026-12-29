import axios from 'axios';
import logger from '../../bot/utils/logger.js';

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
    // Fetch the user's guilds from Discord to verify server-side
    const response = await axios.get('https://discord.com/api/users/@me/guilds', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const guilds = response.data;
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
