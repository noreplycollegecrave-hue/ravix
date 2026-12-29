import { Router } from 'express';
import { requireAuth, requireGuildAccess } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import Giveaway from '../../database/models/Giveaway.js';
import { giveawayCreateSchema, validate } from '../../shared/validators/index.js';
import { PAGINATION } from '../../shared/constants/index.js';

const router = Router();

router.get('/:guildId/giveaways', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const status = req.query.status ?? 'active';
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;

    const query = { guildId };
    if (status !== 'all') query.status = status;

    const [giveaways, total] = await Promise.all([
      Giveaway.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Giveaway.countDocuments(query),
    ]);

    res.json({ giveaways, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch giveaways' });
  }
});

router.patch('/:guildId/giveaways/:giveawayId', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const { guildId, giveawayId } = req.params;
    const { action } = req.body;

    const giveaway = await Giveaway.findOne({ _id: giveawayId, guildId });
    if (!giveaway) return res.status(404).json({ error: 'Giveaway not found' });

    if (action === 'end') {
      giveaway.status = 'ended';
      giveaway.endedAt = new Date();
      await giveaway.save();
    } else if (action === 'reroll') {
      if (giveaway.status !== 'ended') return res.status(400).json({ error: 'Can only reroll ended giveaways' });
      const shuffled = [...giveaway.participants].sort(() => Math.random() - 0.5);
      giveaway.winners = shuffled.slice(0, giveaway.winnerCount);
      await giveaway.save();
    }

    res.json(giveaway);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update giveaway' });
  }
});

export default router;
