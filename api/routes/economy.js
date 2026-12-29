import { Router } from 'express';
import { requireAuth, requireGuildAccess } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import Economy from '../../database/models/Economy.js';
import Transaction from '../../database/models/Transaction.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import { economySettingsSchema, validate } from '../../shared/validators/index.js';
import { PAGINATION } from '../../shared/constants/index.js';
import mongoose from 'mongoose';

const router = Router();

router.get('/:guildId/economy', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const settings = await GuildSettings.findOne({ guildId: req.params.guildId })
      .select('economy')
      .lean();
    res.json(settings?.economy ?? {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch economy settings' });
  }
});

router.patch('/:guildId/economy', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const validated = validate(economySettingsSchema, req.body);
    const update = Object.fromEntries(
      Object.entries(validated).map(([k, v]) => [`economy.${k}`, v])
    );
    const settings = await GuildSettings.findOneAndUpdate(
      { guildId: req.params.guildId },
      { $set: update },
      { new: true, upsert: true }
    );
    res.json(settings.economy);
  } catch (err) {
    if (err.message.startsWith('Validation')) return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Failed to update economy settings' });
  }
});

router.get('/:guildId/transactions', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;
    const userId = req.query.userId;
    const type = req.query.type;

    const query = { guildId };
    if (userId) query.userId = userId;
    if (type) query.type = type;

    const [transactions, total] = await Promise.all([
      Transaction.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Transaction.countDocuments(query),
    ]);

    res.json({ transactions, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

router.get('/:guildId/economy/wallets', requireAuth, requireGuildAccess, async (req, res) => {
  try {
    const { guildId } = req.params;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, PAGINATION.MAX_PAGE_SIZE);
    const skip = (page - 1) * limit;

    const [wallets, total] = await Promise.all([
      Economy.find({ guildId }).sort({ balance: -1 }).skip(skip).limit(limit).lean(),
      Economy.countDocuments({ guildId }),
    ]);

    res.json({ wallets, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch wallets' });
  }
});

/**
 * Admin: adjust a user's balance
 */
router.patch('/:guildId/economy/wallets/:userId', requireAuth, csrfProtection, requireGuildAccess, async (req, res) => {
  try {
    const { guildId, userId } = req.params;
    const { amount, reason } = req.body;

    if (typeof amount !== 'number' || isNaN(amount)) {
      return res.status(400).json({ error: 'amount must be a number' });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const wallet = await Economy.findOne({ guildId, userId }).session(session);
      if (!wallet) {
        await session.abortTransaction();
        return res.status(404).json({ error: 'Wallet not found' });
      }

      const newBalance = wallet.balance + amount;
      if (newBalance < 0) {
        await session.abortTransaction();
        return res.status(400).json({ error: 'Balance cannot go below 0' });
      }

      wallet.balance = newBalance;
      if (amount > 0) wallet.totalEarned += amount;
      else wallet.totalSpent += Math.abs(amount);
      await wallet.save({ session });

      await Transaction.create([{
        guildId, userId,
        type: amount > 0 ? 'admin_add' : 'admin_remove',
        amount,
        balanceBefore: wallet.balance - amount,
        balanceAfter: wallet.balance,
        description: reason || 'Admin adjustment',
        relatedUserId: req.user.discordId,
      }], { session });

      await session.commitTransaction();
      res.json(wallet);
    } catch (e) {
      await session.abortTransaction();
      throw e;
    } finally {
      session.endSession();
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to adjust balance' });
  }
});

export default router;
