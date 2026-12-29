import { Router } from 'express';
import { requireAuth, requireGuildAccess } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import Ticket from '../../database/models/Ticket.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import { ticketCategorySchema, validate } from '../../shared/validators/index.js';
import { PAGINATION } from '../../shared/constants/index.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.get('/:guildId/tickets', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const status = req.query.status;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;

    const query = { guildId };
    if (status) query.status = status;

    const [tickets, total, openCount, closedCount] = await Promise.all([
      Ticket.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Ticket.countDocuments(query),
      Ticket.countDocuments({ guildId, status: 'open' }),
      Ticket.countDocuments({ guildId, status: 'closed' }),
    ]);

    res.json({ tickets, total, page, pages: Math.ceil(total / limit), openCount, closedCount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

router.get('/:guildId/tickets/settings', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const settings = await GuildSettings.findOne({ guildId: req.params.guildId })
      .select('tickets')
      .lean();
    res.json(settings?.tickets ?? {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch ticket settings' });
  }
});

router.patch('/:guildId/tickets/settings', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const { enabled, transcriptChannel, maxOpenPerUser } = req.body;

    const settings = await GuildSettings.findOneAndUpdate(
      { guildId },
      {
        $set: {
          'tickets.enabled': enabled,
          'tickets.transcriptChannel': transcriptChannel,
          'tickets.maxOpenPerUser': maxOpenPerUser,
        },
      },
      { new: true, upsert: true }
    );
    res.json(settings.tickets);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update ticket settings' });
  }
});

router.post('/:guildId/tickets/categories', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const validated = validate(ticketCategorySchema, req.body);
    validated.id = uuidv4().slice(0, 8);

    const settings = await GuildSettings.findOneAndUpdate(
      { guildId },
      { $push: { 'tickets.categories': validated } },
      { new: true, upsert: true }
    );
    res.json(settings.tickets);
  } catch (err) {
    if (err.message.startsWith('Validation')) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Failed to create category' });
  }
});

router.patch('/:guildId/tickets/:ticketId', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const { guildId, ticketId } = req.params;
    const { status, closedReason } = req.body;

    const ticket = await Ticket.findOneAndUpdate(
      { guildId, ticketId },
      { $set: { status, closedReason: closedReason || null, closedAt: status === 'closed' ? new Date() : null } },
      { new: true }
    );

    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update ticket' });
  }
});

export default router;
