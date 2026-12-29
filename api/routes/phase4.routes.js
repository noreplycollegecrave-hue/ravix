// ============================================================
// RAVIX — Guild Overview, Settings, AutoMod, Community, Analytics Routes
// ============================================================

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { requireGuildAccess } from '../middleware/requireGuildAccess.js';
import { requireGuildAdmin } from '../middleware/requireGuildAdmin.js';
import { csrfProtection } from '../middleware/csrf.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  settingsPatchSchema,
  automodPatchSchema,
  createPollSchema,
  createEventSchema,
  suggestionPatchSchema,
} from '../validators/settings.schema.js';
import { sendApiError, sendApiSuccess } from '../utils/apiResponse.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { invalidateGuildPrefix } from '../../bot/services/prefixService.js';
import { SHOP_CATALOG } from '../../bot/games/utils/gameConstants.js';
import { createServerEvent } from '../../bot/services/community/eventService.js';
import Guild from '../../database/models/Guild.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import AutomodConfig from '../../database/models/AutomodConfig.js';
import Player from '../../database/models/Player.js';
import Ticket from '../../database/models/Ticket.js';
import Giveaway from '../../database/models/Giveaway.js';
import Poll from '../../database/models/Poll.js';
import Suggestion from '../../database/models/Suggestion.js';
import ServerEvent from '../../database/models/ServerEvent.js';
import ActivityLog from '../../database/models/ActivityLog.js';

const router = Router();

function flattenDot(prefix, obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const p = `${prefix}.${k}`;
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flattenDot(p, v));
    else out[p] = v;
  }
  return out;
}

// GET /api/guilds/:guildId/status
router.get('/:guildId/status', authenticate, requireGuildAccess, async (req, res) => {
  const guild = req.botGuild;
  return sendApiSuccess(res, {
    guildId: guild.guildId,
    name: guild.guildName ?? guild.name,
    isActive: guild.isActive,
    botInstalled: true,
    isAdmin: Boolean(req.isGuildAdmin),
  });
});

// GET /api/guilds/:guildId/overview
router.get('/:guildId/overview', authenticate, requireGuildAccess, async (req, res) => {
  const { guildId } = req.params;
  const [guild, activePlayers, openTickets, activeGiveaways, recentActivity] = await Promise.all([
    Guild.findOne({ guildId }).lean(),
    Player.countDocuments({ guildId }),
    Ticket.countDocuments({ guildId, status: 'open' }),
    Giveaway.countDocuments({ guildId, status: 'active' }),
    ActivityLog.find({ guildId }).sort({ createdAt: -1 }).limit(15).lean(),
  ]);

  if (!guild) return sendApiError(res, 404, 'GUILD_NOT_FOUND', 'Guild not found.');

  return sendApiSuccess(res, {
    guild: {
      guildId: guild.guildId,
      name: guild.guildName ?? guild.name,
      icon: guild.icon,
      memberCount: guild.memberCount,
      isActive: guild.isActive,
    },
    stats: guild.stats ?? {},
    activePlayers,
    openTickets,
    activeGiveaways,
    recentActivity,
  });
});

// GET /api/guilds/:guildId/settings
router.get('/:guildId/settings', authenticate, requireGuildAccess, async (req, res) => {
  const settings = await GuildSettings.findOne({ guildId: req.params.guildId }).lean();
  return sendApiSuccess(res, settings ?? { guildId: req.params.guildId });
});

// PATCH /api/guilds/:guildId/settings (partial updates, strict prefix auth)
router.patch(
  '/:guildId/settings',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(settingsPatchSchema),
  async (req, res, next) => {
    if (req.body.prefix !== undefined && !req.isGuildAdmin && !req.guild?.owner) {
      return requireGuildAdmin(req, res, next);
    }

    const { guildId } = req.params;
    const updated = await GuildSettings.findOneAndUpdate(
      { guildId },
      { $set: req.body },
      { new: true, upsert: true }
    );

    if (req.body.prefix !== undefined) {
      invalidateGuildPrefix(guildId);
    }

    return sendApiSuccess(res, updated);
  }
);

// GET /api/guilds/:guildId/automod
router.get('/:guildId/automod', authenticate, requireGuildAccess, async (req, res) => {
  const cfg = await AutomodConfig.findOne({ guildId: req.params.guildId }).lean();
  return sendApiSuccess(res, cfg ?? { guildId: req.params.guildId, enabled: false });
});

// PATCH /api/guilds/:guildId/automod
router.patch(
  '/:guildId/automod',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(automodPatchSchema),
  async (req, res) => {
    const { guildId } = req.params;
    const update = flattenDot('', req.body);
    const cleaned = Object.fromEntries(
      Object.entries(update).map(([k, v]) => [k.replace(/^\./, ''), v])
    );

    const cfg = await AutomodConfig.findOneAndUpdate(
      { guildId },
      { $set: cleaned },
      { new: true, upsert: true }
    );
    return sendApiSuccess(res, cfg);
  }
);

// GET /api/guilds/:guildId/shop
router.get('/:guildId/shop', authenticate, requireGuildAccess, (_req, res) => {
  return sendApiSuccess(res, { items: SHOP_CATALOG });
});

// GET /api/guilds/:guildId/polls
router.get('/:guildId/polls', authenticate, requireGuildAccess, async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const query = { guildId: req.params.guildId };
  const [polls, total] = await Promise.all([
    Poll.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Poll.countDocuments(query),
  ]);
  return sendApiSuccess(res, polls, { meta: buildPaginationMeta(page, limit, total) });
});

// POST /api/guilds/:guildId/polls
router.post(
  '/:guildId/polls',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(createPollSchema),
  async (req, res) => {
    const poll = await Poll.create({
      guildId: req.params.guildId,
      channelId: req.body.channelId,
      creatorId: req.user.discordId,
      question: req.body.question,
      options: req.body.options.map((label) => ({ label, votes: [] })),
      multiVote: req.body.multiVote,
      status: 'active',
    });
    return sendApiSuccess(res, poll, { status: 201 });
  }
);

// GET /api/guilds/:guildId/suggestions
router.get('/:guildId/suggestions', authenticate, requireGuildAccess, async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const query = { guildId: req.params.guildId };
  const [suggestions, total] = await Promise.all([
    Suggestion.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Suggestion.countDocuments(query),
  ]);
  return sendApiSuccess(res, suggestions, { meta: buildPaginationMeta(page, limit, total) });
});

// PATCH /api/guilds/:guildId/suggestions/:suggestionId
router.patch(
  '/:guildId/suggestions/:suggestionId',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(suggestionPatchSchema),
  async (req, res) => {
    const updated = await Suggestion.findOneAndUpdate(
      { _id: req.params.suggestionId, guildId: req.params.guildId },
      {
        $set: {
          status: req.body.status,
          reviewNote: req.body.reviewNote ?? null,
          reviewedBy: req.user.discordId,
          reviewedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!updated) return sendApiError(res, 404, 'SUGGESTION_NOT_FOUND', 'Suggestion not found.');
    return sendApiSuccess(res, updated);
  }
);

// GET /api/guilds/:guildId/events
router.get('/:guildId/events', authenticate, requireGuildAccess, async (req, res) => {
  const events = await ServerEvent.find({ guildId: req.params.guildId })
    .sort({ scheduledAt: 1 })
    .limit(50)
    .lean();
  return sendApiSuccess(res, events);
});

// POST /api/guilds/:guildId/events
router.post(
  '/:guildId/events',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(createEventSchema),
  async (req, res) => {
    try {
      const event = await createServerEvent({
        guildId: req.params.guildId,
        channelId: req.body.channelId,
        creatorId: req.user.discordId,
        title: req.body.title,
        description: req.body.description,
        scheduledAt: req.body.scheduledAt,
        timezone: req.body.timezone,
      });
      return sendApiSuccess(res, event, { status: 201 });
    } catch (err) {
      return sendApiError(res, 400, 'INVALID_EVENT', err.message);
    }
  }
);

// GET /api/guilds/:guildId/analytics
router.get('/:guildId/analytics', authenticate, requireGuildAccess, async (req, res) => {
  const { guildId } = req.params;
  const range = req.query.range || '7d';
  const days = range === '24h' ? 1 : range === '30d' ? 30 : 7;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const activityByDay = await ActivityLog.aggregate([
    { $match: { guildId, createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return sendApiSuccess(res, { range, since: since.toISOString(), activityByDay });
});

// GET /api/guilds/:guildId/logs
router.get('/:guildId/logs', authenticate, requireGuildAccess, async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const query = { guildId: req.params.guildId };
  if (typeof req.query.type === 'string') query.type = req.query.type;

  const [logs, total] = await Promise.all([
    ActivityLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ActivityLog.countDocuments(query),
  ]);
  return sendApiSuccess(res, logs, { meta: buildPaginationMeta(page, limit, total) });
});

export default router;
