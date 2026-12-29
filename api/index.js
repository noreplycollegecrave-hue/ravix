// ============================================================
// RAVIX — Express App Factory (Phase 4 API)
// ============================================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import passport from 'passport';
import { createCorsOptions } from './config/cors.js';
import { createSessionMiddleware } from './config/session.js';
import { setupPassport } from './config/passport.js';
import { apiRateLimiter, authRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { getConnectionStatus } from '../database/connect.js';
import { sendApiSuccess } from './utils/apiResponse.js';

import authRoutes from './routes/auth.routes.js';
import phase4Routes from './routes/phase4.routes.js';
import phase6Routes from './routes/phase6.routes.js';
import arenaRoutes from './routes/arena.routes.js';
import aiRoutes from './routes/ai.routes.js';
import saasRoutes from './routes/saas.routes.js';
import guildRoutes from './routes/guilds.js';
import gamingRoutes from './routes/gaming.js';
import moderationRoutes from './routes/moderation.js';
import economyRoutes from './routes/economy.js';
import ticketRoutes from './routes/tickets.js';
import giveawayRoutes from './routes/giveaways.js';

export function createApiApp({ env = process.env, useMemoryStore = false } = {}) {
  const app = express();

  // Required behind Nginx / reverse proxy so secure HTTPS session cookies are issued
  if (env.NODE_ENV === 'production' || env.TRUST_PROXY === '1' || env.TRUST_PROXY === 'true') {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      contentSecurityPolicy: false,
    })
  );
  app.use(cors(createCorsOptions(env)));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  app.use('/api/', apiRateLimiter);
  app.use('/auth/', authRateLimiter);

  app.use(createSessionMiddleware(env, { useMemoryStore }));

  setupPassport(passport, env);
  app.use(passport.initialize());
  app.use(passport.session());

  // Health endpoint (never exposes secrets/credentials)
  const healthHandler = (_req, res) => {
    const db = getConnectionStatus();
    return sendApiSuccess(res, {
      status: 'ok',
      service: 'RAVIX API',
      version: '1.0.0',
      database: { connected: db.isConnected, state: db.state },
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  };
  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  // Readiness probe (503 when database is not connected)
  app.get('/api/ready', (_req, res) => {
    const db = getConnectionStatus();
    if (!db.isConnected) {
      return res.status(503).json({
        success: false,
        error: { code: 'NOT_READY', message: 'Database connection unavailable.' },
      });
    }
    return sendApiSuccess(res, {
      ready: true,
      database: { connected: true, state: db.state },
      timestamp: new Date().toISOString(),
    });
  });

  // Routes
  app.use('/auth', authRoutes);
  app.use('/api', phase6Routes);
  app.use('/api', saasRoutes);
  app.use('/api/guilds', phase4Routes);
  app.use('/api/guilds', arenaRoutes);
  app.use('/api/guilds', aiRoutes);
  app.use('/api/guilds', guildRoutes);
  app.use('/api/guilds', gamingRoutes);
  app.use('/api/guilds', moderationRoutes);
  app.use('/api/guilds', economyRoutes);
  app.use('/api/guilds', ticketRoutes);
  app.use('/api/guilds', giveawayRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
