import { Router } from 'express';
import axios from 'axios';
import { requireAuth, requireGuildAccess } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import Guild from '../../database/models/Guild.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import Player from '../../database/models/Player.js';
import ActivityLog from '../../database/models/ActivityLog.js';

const router = Router();
const userGuildsCache = new Map();
const GUILDS_CACHE_TTL_MS = 60_000;

/**
 * GET /api/guilds
 * Returns all guilds where the user has ManageGuild and the bot is present.
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    const accessToken = req.session?.discordAccessToken || req.session?.accessToken;
    if (!accessToken) {
      return res.status(401).json({ error: 'Discord session expired' });
    }

    // Short 60s cache prevents Discord API 429 rate limits when navigating dashboard
    const cacheKey = req.user?.discordId || accessToken.slice(-16);
    const cached = userGuildsCache.get(cacheKey);
    let userGuilds;
    if (cached && Date.now() < cached.expiresAt) {
      userGuilds = cached.data;
    } else {
      const resp = await axios.get('https://discord.com/api/users/@me/guilds', {
        headers: { Authorization: `Bearer ${accessToken}` },
        timeout: 10_000,
      });
      userGuilds = resp.data;
      userGuildsCache.set(cacheKey, { data: userGuilds, expiresAt: Date.now() + GUILDS_CACHE_TTL_MS });
    }

    // Filter to guilds where user has ManageGuild or is Admin
    const manageableGuilds = userGuilds.filter((g) => {
      const perms = BigInt(g.permissions);
      return (perms & BigInt(0x20)) || (perms & BigInt(0x8));
    });

    // Cross-reference with guilds where the bot is present
    const guildIds = manageableGuilds.map((g) => g.id);
    const botGuilds = await Guild.find({ guildId: { $in: guildIds }, isActive: true })
      .select('guildId name icon stats')
      .lean();

    const botGuildIds = new Set(botGuilds.map((g) => g.guildId));

    const result = manageableGuilds.map((g) => ({
      id: g.id,
      name: g.name,
      icon: g.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png` : null,
      hasBot: botGuildIds.has(g.id),
      permissions: g.permissions,
      owner: g.owner,
    }));

    res.json(result);
  } catch (err) {
    if (err.response?.status === 401) {
      return res.status(401).json({ error: 'Discord session expired' });
    }
    res.status(500).json({ error: 'Failed to fetch guilds' });
  }
});

/**
 * GET /api/guilds/:guildId
 * Returns full guild info + settings.
 */
router.get('/:guildId', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const [guild, settings] = await Promise.all([
      Guild.findOne({ guildId }).lean(),
      GuildSettings.findOne({ guildId }).lean(),
    ]);

    if (!guild) {
      return res.status(404).json({ error: 'Guild not found — the bot may not be in this server' });
    }

    res.json({ guild, settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch guild' });
  }
});

/**
 * GET /api/guilds/:guildId/stats
 * Returns aggregated stats for the overview dashboard.
 */
router.get('/:guildId/stats', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;

    const [guild, activePlayers, recentLogs] = await Promise.all([
      Guild.findOne({ guildId }).lean(),
      Player.countDocuments({ guildId }),
      ActivityLog.find({ guildId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean(),
    ]);

    if (!guild) {
      return res.status(404).json({ error: 'Guild not found' });
    }

    // 7-day activity breakdown
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const activityByDay = await ActivityLog.aggregate([
      { $match: { guildId, createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      stats: guild.stats,
      memberCount: guild.memberCount,
      activePlayers,
      recentActivity: recentLogs,
      activityByDay,
      botJoinedAt: guild.botJoinedAt,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

/**
 * PATCH /api/guilds/:guildId/settings
 * Updates guild settings.
 */
router.patch('/:guildId/settings', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const { guildSettingsSchema, validate } = await import('../../shared/validators/index.js');
    const validated = validate(guildSettingsSchema, req.body);

    const settings = await GuildSettings.findOneAndUpdate(
      { guildId },
      { $set: validated },
      { new: true, upsert: true }
    );

    res.json(settings);
  } catch (err) {
    if (err.message.startsWith('Validation')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
