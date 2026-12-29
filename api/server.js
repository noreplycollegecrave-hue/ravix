// ============================================================
// RAVIX — API Server Entrypoint (Phase 4 + Socket.IO Ready)
// ============================================================

import 'dotenv/config';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { connectDatabase, disconnectDatabase } from '../database/connect.js';
import { createApiApp } from './index.js';
import { attachRealtimeServer } from './realtime/socketServer.js';
import { deliverOutboxEvents } from './realtime/eventPublisher.js';
import { createSessionMiddleware } from './config/session.js';
import logger from './utils/logger.js';

const app = createApiApp({ env: process.env });
const httpServer = createServer(app);

const io = new SocketServer(httpServer, {
  cors: {
    origin: (process.env.CORS_ORIGINS || process.env.DASHBOARD_URL || 'http://localhost:5173')
      .split(',')
      .map((o) => o.trim())
      .filter((o) => o && o !== '*'),
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

const sessionMiddleware = createSessionMiddleware(process.env);
attachRealtimeServer(io, { sessionMiddleware });
app.set('io', io);

const outboxTimer = setInterval(() => {
  deliverOutboxEvents(io).catch((err) =>
    logger.error({ err: err.message }, 'Outbox delivery loop failed')
  );
}, 5_000);
if (typeof outboxTimer.unref === 'function') outboxTimer.unref();

async function start() {
  const required = [
    'DISCORD_CLIENT_ID',
    'DISCORD_CLIENT_SECRET',
    'DISCORD_CALLBACK_URL',
    'MONGODB_URI',
    'SESSION_SECRET',
  ];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    logger.error({ missing }, 'Missing required API environment variables');
    process.exit(1);
  }

  await connectDatabase(process.env.MONGODB_URI);

  const PORT = process.env.PORT || 3001;
  httpServer.listen(PORT, () => {
    logger.info({ port: PORT }, 'RAVIX API running');
  });
}

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down RAVIX API gracefully...');
  httpServer.close();
  await disconnectDatabase().catch(() => {});
  process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason?.message ?? String(reason) }, 'Unhandled rejection');
});

start().catch((err) => {
  logger.fatal({ err: err.message }, 'Fatal API startup error');
  process.exit(1);
});

export { io, app };
