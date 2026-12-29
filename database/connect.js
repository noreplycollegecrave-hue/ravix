// ============================================================
// RAVIX — MongoDB Connection Manager
// ============================================================

import mongoose from 'mongoose';
import logger from '../bot/utils/logger.js';

let isConnected = false;
let listenersAttached = false;

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('error', (err) => {
    logger.error({ err: err.message }, 'MongoDB connection error');
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    logger.warn('MongoDB disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    isConnected = true;
    logger.info('MongoDB reconnected');
  });
}

/**
 * Connects to MongoDB Atlas using Mongoose.
 * Safe to call multiple times; reuses active connection.
 */
export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  attachConnectionListeners();

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
    });

    isConnected = true;
    logger.info('Connected to MongoDB');
    return mongoose.connection;
  } catch (err) {
    isConnected = false;
    logger.error({ err: err.message }, 'Failed to connect to MongoDB');
    throw err;
  }
}

/**
 * Returns normalized database health status.
 */
export function getConnectionStatus() {
  const readyState = mongoose.connection.readyState;
  const connected = readyState === 1;
  return {
    isConnected: connected,
    readyState,
    state: READY_STATE_LABELS[readyState] ?? 'unknown',
  };
}

/**
 * Gracefully disconnects from MongoDB.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState === 0) {
    isConnected = false;
    return;
  }
  await mongoose.disconnect();
  isConnected = false;
  logger.info('MongoDB disconnected gracefully');
}
