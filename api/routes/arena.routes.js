// ============================================================
// RAVIX Arena — Phase 8 Competitive API Routes (Read + Mutations)
// ============================================================

import { Router } from 'express';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { authenticate } from '../middleware/authenticate.js';
import { requireGuildAccess } from '../middleware/requireGuildAccess.js';
import { csrfProtection } from '../middleware/csrf.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { sendApiError, sendApiSuccess } from '../utils/apiResponse.js';
import Tournament from '../../database/models/Tournament.js';
import PlayerRating from '../../database/models/PlayerRating.js';
import Clan from '../../database/models/Clan.js';
import Season from '../../database/models/Season.js';
import Trade from '../../database/models/Trade.js';
import Mission from '../../database/models/Mission.js';
import Cosmetic from '../../database/models/Cosmetic.js';

const router = Router();

const createTournamentSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(500).optional().default(''),
  gameType: z.enum(['rps', 'tictactoe', 'quiz', 'guess', 'dice']).default('rps'),
  format: z.enum(['single_elimination', 'double_elimination', 'round_robin']).default('single_elimination'),
  maxParticipants: z.number().int().min(2).max(128).default(16),
});

const createClanSchema = z.object({
  name: z.string().min(2).max(40),
  tag: z.string().regex(/^[A-Z0-9]{2,6}$/),
  description: z.string().max(300).optional().default(''),
});

router.get('/:guildId/arena/tournaments', authenticate, requireGuildAccess, async (req, res) => {
  const tournaments = await Tournament.find({ guildId: req.params.guildId })
    .sort({ createdAt: -1 })
    .limit(25)
    .lean();
  return sendApiSuccess(res, tournaments);
});

router.post(
  '/:guildId/arena/tournaments',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(createTournamentSchema),
  async (req, res) => {
    const tournament = await Tournament.create({
      tournamentId: `trn_${uuidv4().slice(0, 8)}`,
      guildId: req.params.guildId,
      createdBy: req.user.discordId,
      name: req.body.name,
      description: req.body.description,
      gameType: req.body.gameType,
      format: req.body.format,
      maxParticipants: req.body.maxParticipants,
      status: 'registration',
    });
    return sendApiSuccess(res, tournament, { status: 201 });
  }
);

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

router.post(
  '/:guildId/arena/clans',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(createClanSchema),
  async (req, res) => {
    try {
      const clan = await Clan.create({
        guildId: req.params.guildId,
        name: req.body.name,
        tag: req.body.tag,
        description: req.body.description,
        ownerId: req.user.discordId,
        members: [{ userId: req.user.discordId, role: 'owner' }],
      });
      return sendApiSuccess(res, clan, { status: 201 });
    } catch (err) {
      if (err?.code === 11000) {
        return sendApiError(res, 409, 'CLAN_EXISTS', 'A clan with that name or tag already exists.');
      }
      return sendApiError(res, 500, 'CLAN_CREATE_FAILED', 'Failed to create clan.');
    }
  }
);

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

router.get('/:guildId/arena/missions', authenticate, requireGuildAccess, async (req, res) => {
  const missions = await Mission.find({ guildId: req.params.guildId, active: true })
    .sort({ cadence: 1 })
    .lean();
  return sendApiSuccess(res, missions);
});

router.get('/:guildId/arena/cosmetics', authenticate, requireGuildAccess, async (_req, res) => {
  const cosmetics = await Cosmetic.find({ active: true }).sort({ rarity: 1 }).lean();
  return sendApiSuccess(res, cosmetics);
});

export default router;
