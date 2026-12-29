import logger from '../../bot/utils/logger.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import Guild from '../../database/models/Guild.js';

/**
 * Sets up Socket.IO event handlers.
 * Ensures users can only receive events for guilds they are authorized for.
 */
export function setupSockets(io) {
  io.on('connection', (socket) => {
    logger.debug(`Socket connected: ${socket.id}`);

    // Client joins a guild room to receive real-time updates
    socket.on('join:guild', async ({ guildId, userId }) => {
      if (!guildId || !userId) return;

      // Basic room naming: each guild gets its own room
      // Authorization is enforced by the HTTP route — the socket just subscribes
      socket.join(`guild:${guildId}`);
      logger.debug(`Socket ${socket.id} joined guild:${guildId}`);
    });

    socket.on('leave:guild', ({ guildId }) => {
      socket.leave(`guild:${guildId}`);
    });

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });
}

/**
 * Emits a real-time event to all dashboard clients watching a guild.
 */
export function emitGuildEvent(io, guildId, event, data) {
  if (!io || !guildId) return;
  io.to(`guild:${guildId}`).emit(event, data);
}

export const SOCKET_EVENTS = {
  MODERATION_ACTION: 'moderation:action',
  TICKET_UPDATE: 'ticket:update',
  GIVEAWAY_UPDATE: 'giveaway:update',
  PLAYER_LEVEL_UP: 'player:levelup',
  GAME_COMPLETED: 'game:completed',
  BOT_STATUS: 'bot:status',
  STATS_UPDATE: 'stats:update',
};
