// ============================================================
// RAVIX — Phase 6 Notifications, Snapshots & Operator Health Routes
// ============================================================

import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { requireGuildAccess } from '../middleware/requireGuildAccess.js';
import { csrfProtection } from '../middleware/csrf.js';
import { sendApiError, sendApiSuccess } from '../utils/apiResponse.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { getConnectionStatus } from '../../database/connect.js';
import { getSocketMetrics } from '../realtime/socketServer.js';
import Notification from '../../database/models/Notification.js';
import AnalyticsSnapshot from '../../database/models/AnalyticsSnapshot.js';
import ScheduledJob from '../../database/models/ScheduledJob.js';
import OutboxEvent from '../../database/models/OutboxEvent.js';

const router = Router();

function isPlatformOperator(discordId) {
  if (!discordId) return false;
  const allowlist = [
    process.env.BOT_OWNER_ID,
    ...(process.env.PLATFORM_OPERATOR_IDS || '').split(','),
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  return allowlist.includes(String(discordId));
}

// GET /api/guilds/:guildId/notifications
router.get('/guilds/:guildId/notifications', authenticate, requireGuildAccess, async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const query = { guildId: req.params.guildId, userId: req.user.discordId };
  if (req.query.unread === 'true') query.read = false;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(query),
    Notification.countDocuments({ guildId: req.params.guildId, userId: req.user.discordId, read: false }),
  ]);

  return sendApiSuccess(res, notifications, {
    meta: { ...buildPaginationMeta(page, limit, total), unreadCount },
  });
});

// PATCH /api/guilds/:guildId/notifications/:id/read
router.patch(
  '/guilds/:guildId/notifications/:id/read',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  async (req, res) => {
    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, guildId: req.params.guildId, userId: req.user.discordId },
      { $set: { read: true, readAt: new Date() } },
      { new: true }
    );
    if (!updated) return sendApiError(res, 404, 'NOTIFICATION_NOT_FOUND', 'Notification not found.');
    return sendApiSuccess(res, updated);
  }
);

// POST /api/guilds/:guildId/notifications/read-all
router.post(
  '/guilds/:guildId/notifications/read-all',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  async (req, res) => {
    const result = await Notification.updateMany(
      { guildId: req.params.guildId, userId: req.user.discordId, read: false },
      { $set: { read: true, readAt: new Date() } }
    );
    return sendApiSuccess(res, { updated: result.modifiedCount });
  }
);

// GET /api/guilds/:guildId/analytics/snapshots?range=7d|30d|90d
router.get('/guilds/:guildId/analytics/snapshots', authenticate, requireGuildAccess, async (req, res) => {
  const days = req.query.range === '90d' ? 90 : req.query.range === '30d' ? 30 : 7;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const snapshots = await AnalyticsSnapshot.find({
    guildId: req.params.guildId,
    snapshotDate: { $gte: since },
  })
    .sort({ snapshotDate: 1 })
    .lean();

  return sendApiSuccess(res, { range: `${days}d`, snapshots });
});

// GET /api/system/health (operator-only infrastructure health)
router.get('/system/health', authenticate, async (req, res) => {
  if (!isPlatformOperator(req.user.discordId)) {
    return sendApiError(res, 403, 'OPERATOR_ONLY', 'Platform operator authorization required.');
  }

  const db = getConnectionStatus();
  const io = req.app.get('io') || null;
  const [pendingJobs, failedJobs, pendingOutbox, failedOutbox] = await Promise.all([
    ScheduledJob.countDocuments({ status: 'pending' }).catch(() => null),
    ScheduledJob.countDocuments({ status: 'failed' }).catch(() => null),
    OutboxEvent.countDocuments({ status: 'pending' }).catch(() => null),
    OutboxEvent.countDocuments({ status: 'failed' }).catch(() => null),
  ]);

  return sendApiSuccess(res, {
    api: { status: 'ok', uptimeSeconds: Math.floor(process.uptime()) },
    database: { connected: db.isConnected, state: db.state },
    socket: getSocketMetrics(io),
    jobs: { pending: pendingJobs, failed: failedJobs },
    outbox: { pending: pendingOutbox, failed: failedOutbox },
    timestamp: new Date().toISOString(),
  });
});

export default router;
