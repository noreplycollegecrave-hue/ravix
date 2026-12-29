// ============================================================
// RAVIX — Hardened Socket.IO Server
// ============================================================

import axios from 'axios';
import Guild from '../../database/models/Guild.js';
import { createSocketAuthMiddleware } from './socketAuth.js';
import { buildGuildRoom, buildUserRoom } from './roomManager.js';
import { subscribeGuildSchema } from './eventSchemas.js';
import { SocketRateLimiter } from './rateLimiter.js';
import logger from '../utils/logger.js';

const MANAGE_GUILD = BigInt(0x20);
const ADMINISTRATOR = BigInt(0x8);

const metrics = {
  connectedClients: 0,
  totalConnections: 0,
  authFailures: 0,
  roomAuthFailures: 0,
  rateLimitHits: 0,
};

async function authorizeGuildSubscription(socket, guildId) {
  const accessToken = socket.data?.accessToken;
  if (!accessToken) {
    return { allowed: false, code: 'DISCORD_SESSION_EXPIRED', message: 'Discord session expired.' };
  }

  const response = await axios.get('https://discord.com/api/users/@me/guilds', {
    headers: { Authorization: `Bearer ${accessToken}` },
    timeout: 8_000,
  });

  const userGuild = (response.data || []).find((g) => g.id === guildId);
  if (!userGuild) {
    return { allowed: false, code: 'NOT_GUILD_MEMBER', message: 'You are not authorized for this guild.' };
  }

  const perms = BigInt(userGuild.permissions || '0');
  if (!userGuild.owner && !(perms & ADMINISTRATOR) && !(perms & MANAGE_GUILD)) {
    return { allowed: false, code: 'FORBIDDEN', message: 'Manage Server permission required.' };
  }

  const botGuild = await Guild.findOne({ guildId, isActive: true }).select('guildId').lean();
  if (!botGuild) {
    return { allowed: false, code: 'BOT_NOT_INSTALLED', message: 'RAVIX is not installed in this guild.' };
  }

  return { allowed: true };
}

export function attachRealtimeServer(io, { sessionMiddleware = null } = {}) {
  const rateLimiter = new SocketRateLimiter({ maxEvents: 30, windowMs: 10_000 });

  if (sessionMiddleware) {
    io.engine.use(sessionMiddleware);
  }

  io.use(createSocketAuthMiddleware());

  io.on('connection', (socket) => {
    metrics.connectedClients++;
    metrics.totalConnections++;

    const userId = socket.data.userId;
    if (/^\d{17,20}$/.test(userId)) {
      socket.join(buildUserRoom(userId));
    }

    socket.on('join:guild', async (payload, ack) => {
      if (!rateLimiter.allow(socket.id)) {
        metrics.rateLimitHits++;
        ack?.({ success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests.' } });
        return;
      }

      const parsed = subscribeGuildSchema.safeParse(payload);
      if (!parsed.success) {
        metrics.roomAuthFailures++;
        ack?.({ success: false, error: { code: 'INVALID_GUILD_ID', message: 'Invalid guildId.' } });
        return;
      }

      const { guildId } = parsed.data;
      try {
        const auth = await authorizeGuildSubscription(socket, guildId);
        if (!auth.allowed) {
          metrics.roomAuthFailures++;
          logger.warn({ userId, guildId, code: auth.code }, 'Socket guild room subscription denied');
          ack?.({ success: false, error: { code: auth.code, message: auth.message } });
          return;
        }

        // Leave previous guild room when switching servers
        if (socket.data.activeGuildRoom) {
          socket.leave(socket.data.activeGuildRoom);
        }

        const room = buildGuildRoom(guildId);
        socket.join(room);
        socket.data.activeGuildRoom = room;
        ack?.({ success: true, room });
      } catch (err) {
        metrics.roomAuthFailures++;
        logger.error({ userId, guildId, err: err.message }, 'Socket guild authorization error');
        ack?.({ success: false, error: { code: 'VERIFY_FAILED', message: 'Could not verify guild access.' } });
      }
    });

    socket.on('leave:guild', (payload) => {
      const parsed = subscribeGuildSchema.safeParse(payload);
      if (!parsed.success) return;
      const room = buildGuildRoom(parsed.data.guildId);
      socket.leave(room);
      if (socket.data.activeGuildRoom === room) {
        socket.data.activeGuildRoom = null;
      }
    });

    socket.on('disconnect', () => {
      metrics.connectedClients = Math.max(0, metrics.connectedClients - 1);
      rateLimiter.remove(socket.id);
    });
  });

  return io;
}

export function getSocketMetrics(io = null) {
  return {
    connectedClients: metrics.connectedClients,
    totalConnections: metrics.totalConnections,
    activeRooms: io?.sockets?.adapter?.rooms?.size ?? 0,
    authFailures: metrics.authFailures,
    roomAuthFailures: metrics.roomAuthFailures,
    rateLimitHits: metrics.rateLimitHits,
  };
}
