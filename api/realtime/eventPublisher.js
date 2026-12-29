// ============================================================
// RAVIX — Reliable Idempotent Event Publisher (Outbox Pattern)
// ============================================================

import { v4 as uuidv4 } from 'uuid';
import OutboxEvent from '../../database/models/OutboxEvent.js';
import { validateRealtimeEvent } from './eventSchemas.js';
import { buildGuildRoom } from './roomManager.js';
import logger from '../utils/logger.js';

const deliveredIds = new Set(); // bounded duplicate guard (fast path)
const MAX_DELIVERED_CACHE = 5_000;

function trackDelivered(eventId) {
  if (deliveredIds.size >= MAX_DELIVERED_CACHE) {
    const oldest = deliveredIds.values().next().value;
    if (oldest !== undefined) deliveredIds.delete(oldest);
  }
  deliveredIds.add(eventId);
}

/**
 * Persists a validated realtime event into the MongoDB Outbox collection.
 */
export async function enqueueOutboxEvent({ eventId = null, eventName, guildId, data = {}, version = 1 }) {
  const envelope = {
    eventId: eventId || `evt_${uuidv4().replace(/-/g, '').slice(0, 16)}`,
    eventName,
    version,
    guildId,
    timestamp: new Date().toISOString(),
    data,
  };

  const check = validateRealtimeEvent(envelope);
  if (!check.valid) {
    throw new Error(`Invalid realtime event: ${check.error}`);
  }

  return OutboxEvent.findOneAndUpdate(
    { eventId: check.event.eventId },
    {
      $setOnInsert: {
        eventId: check.event.eventId,
        guildId: check.event.guildId,
        eventName: check.event.eventName,
        version: check.event.version,
        payload: check.event.data,
        status: 'pending',
      },
    },
    { upsert: true, new: true }
  );
}

/**
 * Emits a validated, deduplicated event directly to an authorized guild room.
 */
export function emitValidatedGuildEvent(io, envelope) {
  if (!io) return { emitted: false, reason: 'no_io' };

  const check = validateRealtimeEvent(envelope);
  if (!check.valid) {
    return { emitted: false, reason: check.error };
  }

  if (deliveredIds.has(check.event.eventId)) {
    return { emitted: false, duplicate: true };
  }

  const room = buildGuildRoom(check.event.guildId);
  io.to(room).emit(check.event.eventName, check.event);
  trackDelivered(check.event.eventId);
  return { emitted: true, room, eventId: check.event.eventId };
}

/**
 * Polls pending outbox events and delivers them to Socket.IO rooms with retry tracking.
 */
export async function deliverOutboxEvents(io, { limit = 25 } = {}) {
  if (!io) return 0;
  let delivered = 0;

  for (let i = 0; i < limit; i++) {
    const doc = await OutboxEvent.findOneAndUpdate(
      { status: 'pending' },
      { $set: { status: 'delivering' }, $inc: { attempts: 1 } },
      { sort: { createdAt: 1 }, new: true }
    );
    if (!doc) break;

    try {
      const result = emitValidatedGuildEvent(io, {
        eventId: doc.eventId,
        eventName: doc.eventName,
        version: doc.version,
        guildId: doc.guildId,
        timestamp: (doc.createdAt ?? new Date()).toISOString(),
        data: doc.payload ?? {},
      });

      if (!result.emitted && !result.duplicate) {
        throw new Error(result.reason || 'Failed to emit');
      }

      doc.status = 'delivered';
      doc.deliveredAt = new Date();
      doc.lastError = null;
      await doc.save();
      delivered++;
    } catch (err) {
      doc.lastError = err.message;
      doc.status = doc.attempts >= doc.maxAttempts ? 'failed' : 'pending';
      await doc.save();
      logger.error({ eventId: doc.eventId, err: err.message }, 'Outbox event delivery failed');
    }
  }

  return delivered;
}

export function clearDeliveredCache() {
  deliveredIds.clear();
}
