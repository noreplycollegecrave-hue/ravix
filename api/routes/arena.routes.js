// ============================================================
// RAVIX Arena — Phase 8 Competitive API Routes
// ============================================================

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { requireGuildAccess } from '../middleware/requireGuildAccess.js';
import { sendApiSuccess } from '../utils/apiResponse.js';
import Tournament from '../../database/models/Tournament.js';
import PlayerRating from '../../database/models/PlayerRating.js';
import Clan from '../../database/models/Clan.js';
import Season from '../../database/models/Season.js';
import Trade from '../../database/models/Trade.js';

const router = Router();

router.get('/:guildId/arena/tournaments', authenticate, requireGuildAccess, async (req, res) => {
  const tournaments = await Tournament.find({ guildId: req.params.guildId })
    .sort({ createdAt: -1 })
    .limit(25)
    .lean();
  return sendApiSuccess(res, tournaments);
});

router.get('/:guildId/arena/rankings', authenticate, requireGuildAccess, async (req, res) => {
  const rankings = await PlayerRating.find({ guildId: req.params.guildId, gameType: 'global' })
    .sort({ rating: -1 })
    .limit(50)
    .lean();
  return sendApiSuccess(res, rankings);
});

router.get('/:guildId/arena/clans', authenticate, requireGuildAccess, async (req, res) => {
  const clans = await Clan.find({ guildId: req.params.guildId, isActive: true })
    .sort({ xp: -1 })
    .limit(50)
    .lean();
  return sendApiSuccess(res, clans);
});

router.get('/:guildId/arena/seasons', authenticate, requireGuildAccess, async (req, res) => {
  const seasons = await Season.find({ guildId: req.params.guildId })
    .sort({ startsAt: -1 })
    .limit(10)
    .lean();
  return sendApiSuccess(res, seasons);
});

router.get('/:guildId/arena/trades', authenticate, requireGuildAccess, async (req, res) => {
  const trades = await Trade.find({ guildId: req.params.guildId })
    .sort({ createdAt: -1 })
    .limit(25)
    .lean();
  return sendApiSuccess(res, trades);
});

export default router;
