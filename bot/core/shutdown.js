// ============================================================
// RAVIX — Graceful Shutdown Handler
// ============================================================

import { disconnectDatabase } from '../../database/connect.js';
import { cooldownManager } from '../handlers/cooldownHandler.js';
import { stopSessionExpiryJob } from '../games/managers/gameManager.js';
import { stopJobScheduler } from '../services/jobs/schedulerService.js';
import logger from '../utils/logger.js';

let isShuttingDown = false;
let handlersRegistered = false;

/**
 * Performs an idempotent graceful shutdown of the bot, timers, health server, and DB.
 */
export async function gracefulShutdown({
  signal = 'UNKNOWN',
  client = null,
  healthServer = null,
  exit = true,
  exitCode = 0,
} = {}) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info({ signal }, 'Shutting down RAVIX gracefully...');

  cooldownManager.stopAutoCleanup();
  stopSessionExpiryJob();
  stopJobScheduler();

  if (healthServer) {
    await new Promise((resolve) => {
      healthServer.close(() => resolve());
    });
  }

  if (client && typeof client.destroy === 'function') {
    try {
      client.destroy();
      logger.info('Discord client destroyed');
    } catch (err) {
      logger.error({ err: err.message }, 'Error destroying Discord client');
    }
  }

  try {
    await disconnectDatabase();
  } catch (err) {
    logger.error({ err: err.message }, 'Error disconnecting MongoDB');
  }

  if (exit) {
    process.exit(exitCode);
  }
}

/**
 * Registers SIGINT, SIGTERM, uncaughtException, and unhandledRejection handlers once.
 */
export function registerShutdownHandlers({ client, healthServer = null } = {}) {
  if (handlersRegistered) return;
  handlersRegistered = true;

  process.on('SIGINT', () => {
    gracefulShutdown({ signal: 'SIGINT', client, healthServer, exitCode: 0 });
  });

  process.on('SIGTERM', () => {
    gracefulShutdown({ signal: 'SIGTERM', client, healthServer, exitCode: 0 });
  });

  process.on('unhandledRejection', (reason) => {
    const message = reason instanceof Error ? reason.message : String(reason);
    logger.error({ err: message }, 'Unhandled Promise Rejection');
  });

  process.on('uncaughtException', (err) => {
    logger.fatal({ err: err.message, stack: err.stack }, 'Uncaught Exception');
    gracefulShutdown({ signal: 'uncaughtException', client, healthServer, exitCode: 1 });
  });
}

export function resetShutdownState() {
  isShuttingDown = false;
  handlersRegistered = false;
}
