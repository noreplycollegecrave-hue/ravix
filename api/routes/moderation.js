import { Router } from 'express';
import { requireAuth, requireGuildAccess } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import ModerationAction from '../../database/models/ModerationAction.js';
import Warning from '../../database/models/Warning.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import { moderationSettingsSchema, automodSettingsSchema, validate } from '../../shared/validators/index.js';
import { PAGINATION } from '../../shared/constants/index.js';

const router = Router();

router.get('/:guildId/moderation', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const settings = await GuildSettings.findOne({ guildId: req.params.guildId })
      .select('moderation automod')
      .lean();
    res.json(settings ?? {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch moderation settings' });
  }
});

function flattenToDot(prefix, obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = `${prefix}.${key}`;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenToDot(path, value));
    } else {
      result[path] = value;
    }
  }
  return result;
}

router.patch('/:guildId/moderation', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const validated = validate(moderationSettingsSchema, req.body);
    const update = flattenToDot('moderation', validated);
    const settings = await GuildSettings.findOneAndUpdate(
      { guildId: req.params.guildId },
      { $set: update },
      { new: true, upsert: true }
    );
    res.json(settings.moderation);
  } catch (err) {
    if (err.message.startsWith('Validation')) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Failed to update moderation settings' });
  }
});

router.get('/:guildId/automod', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const settings = await GuildSettings.findOne({ guildId: req.params.guildId })
      .select('automod')
      .lean();
    res.json({ automod: settings?.automod || {} });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch automod settings' });
  }
});

router.patch('/:guildId/automod', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const validated = validate(automodSettingsSchema, req.body);
    const update = flattenToDot('automod', validated);
    const settings = await GuildSettings.findOneAndUpdate(
      { guildId: req.params.guildId },
      { $set: update },
      { new: true, upsert: true }
    );
    res.json(settings.automod);
  } catch (err) {
    if (err.message.startsWith('Validation')) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Failed to update automod settings' });
  }
});

router.get('/:guildId/moderation/logs', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;
    const userId = req.query.userId;
    const action = req.query.action;

    const query = { guildId };
    if (userId) query.userId = userId;
    if (action) query.action = action;

    const [logs, total] = await Promise.all([
      ModerationAction.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ModerationAction.countDocuments(query),
    ]);

    res.json({ logs, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch moderation logs' });
  }
});

router.get('/:guildId/moderation/warnings', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const userId = req.query.userId;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;

    const query = { guildId, active: true };
    if (userId) query.userId = userId;

    const [warnings, total] = await Promise.all([
      Warning.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Warning.countDocuments(query),
    ]);

    res.json({ warnings, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch warnings' });
  }
});

export default router;
