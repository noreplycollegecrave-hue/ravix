import { Router } from 'express';
import { requireAuth, requireGuildAccess } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import Player from '../../database/models/Player.js';
import GameHistory from '../../database/models/GameHistory.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import { gamingSettingsSchema, validate } from '../../shared/validators/index.js';
import { PAGINATION } from '../../shared/constants/index.js';

const router = Router();

/**
 * GET /api/guilds/:guildId/gaming
 */
router.get('/:guildId/gaming', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const settings = await GuildSettings.findOne({ guildId: req.params.guildId })
      .select('gaming features.gaming features.leveling')
      .lean();
    res.json(settings?.gaming ?? {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch gaming settings' });
  }
});

/**
 * PATCH /api/guilds/:guildId/gaming
 */
router.patch('/:guildId/gaming', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const validated = validate(gamingSettingsSchema, req.body);
    const settings = await GuildSettings.findOneAndUpdate(
      { guildId: req.params.guildId },
      { $set: { gaming: validated } },
      { new: true, upsert: true }
    );
    res.json(settings.gaming);
  } catch (err) {
    if (err.message.startsWith('Validation')) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Failed to update gaming settings' });
  }
});

/**
 * GET /api/guilds/:guildId/leaderboard
 */
router.get('/:guildId/leaderboard', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const type = req.query.type ?? 'xp';
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;

    const sortField = type === 'wins' ? 'gamesWon' : 'totalXp';
    const [players, total] = await Promise.all([
      Player.find({ guildId }).sort({ [sortField]: -1 }).skip(skip).limit(limit).lean(),
      Player.countDocuments({ guildId }),
    ]);

    res.json({ players, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

/**
 * GET /api/guilds/:guildId/players
 */
router.get('/:guildId/players', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;
    const search = req.query.search;

    const query = { guildId };
    if (search) query.username = { $regex: search, $options: 'i' };

    const [players, total] = await Promise.all([
      Player.find(query).sort({ totalXp: -1 }).skip(skip).limit(limit).lean(),
      Player.countDocuments(query),
    ]);

    res.json({ players, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

/**
 * GET /api/guilds/:guildId/game-history
 */
router.get('/:guildId/game-history', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const history = await GameHistory.find({ guildId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch game history' });
  }
});

export default router;
