import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApiApp } from '../../api/index.js';
import { SOCKET_EVENTS, validateRealtimeEvent } from '../../api/realtime/eventSchemas.js';
import { buildGuildRoom, buildUserRoom, isSafeRoomName } from '../../api/realtime/roomManager.js';
import { SocketRateLimiter } from '../../api/realtime/rateLimiter.js';
import { verifySocketSession } from '../../api/realtime/socketAuth.js';
import { emitValidatedGuildEvent, clearDeliveredCache } from '../../api/realtime/eventPublisher.js';
import Notification from '../../database/models/Notification.js';
import AnalyticsSnapshot from '../../database/models/AnalyticsSnapshot.js';
import OutboxEvent from '../../database/models/OutboxEvent.js';

describe('Phase 6 Real-Time Systems, Socket.IO & Live Analytics', () => {
  beforeEach(() => {
    clearDeliveredCache();
  });

  it('builds safe server-side room names and rejects arbitrary rooms', () => {
    expect(buildGuildRoom('123456789012345678')).toBe('guild:123456789012345678');
    expect(buildUserRoom('123456789012345678')).toBe('user:123456789012345678');
    expect(() => buildGuildRoom('admin:all')).toThrow();
    expect(isSafeRoomName('guild:123456789012345678')).toBe(true);
    expect(isSafeRoomName('global:secrets')).toBe(false);
  });

  it('validates event envelopes, strips sensitive fields, and suppresses duplicates', () => {
    const check = validateRealtimeEvent({
      eventId: 'evt_test_001',
      eventName: SOCKET_EVENTS.TICKET_CREATED,
      version: 1,
      guildId: '123456789012345678',
      timestamp: new Date().toISOString(),
      data: { ticketId: 't1', transcript: 'PRIVATE SECRET', token: 'leak' },
    });

    expect(check.valid).toBe(true);
    expect(check.event.data.transcript).toBeUndefined();
    expect(check.event.data.token).toBeUndefined();

    const bad = validateRealtimeEvent({
      eventId: 'evt_bad',
      eventName: 'arbitrary:hack',
      guildId: '123456789012345678',
      timestamp: new Date().toISOString(),
    });
    expect(bad.valid).toBe(false);

    const emitSpy = vi.fn();
    const fakeIo = { to: () => ({ emit: emitSpy }) };
    const env = {
      eventId: 'evt_dup_01',
      eventName: SOCKET_EVENTS.GAME_COMPLETED,
      version: 1,
      guildId: '123456789012345678',
      timestamp: new Date().toISOString(),
      data: { gameType: 'rps' },
    };

    expect(emitValidatedGuildEvent(fakeIo, env).emitted).toBe(true);
    expect(emitValidatedGuildEvent(fakeIo, env).duplicate).toBe(true);
    expect(emitSpy).toHaveBeenCalledTimes(1);
  });

  it('enforces socket session auth and per-socket rate limiting', () => {
    expect(verifySocketSession({ session: null }).authenticated).toBe(false);
    expect(verifySocketSession({ session: { passport: {} } }).authenticated).toBe(false);
    expect(verifySocketSession({ session: { passport: { user: '123456789012345678' } } })).toMatchObject({
      authenticated: true,
      userId: '123456789012345678',
    });

    const limiter = new SocketRateLimiter({ maxEvents: 2, windowMs: 1000 });
    expect(limiter.allow('sock1', 100)).toBe(true);
    expect(limiter.allow('sock1', 200)).toBe(true);
    expect(limiter.allow('sock1', 300)).toBe(false);
    expect(limiter.allow('sock1', 1500)).toBe(true);
  });

  it('defines unique indexes on Notification, AnalyticsSnapshot, and OutboxEvent', () => {
    expect(OutboxEvent.schema.path('eventId').options.unique).toBe(true);

    const snapUnique = AnalyticsSnapshot.schema.indexes().some(
      ([fields, opts]) => fields.guildId === 1 && fields.snapshotDate === 1 && opts?.unique
    );
    expect(snapUnique).toBe(true);

    const notifDedupe = Notification.schema.indexes().some(
      ([fields, opts]) => fields.dedupeKey === 1 && opts?.unique
    );
    expect(notifDedupe).toBe(true);
  });

  it('protects /api/system/health behind authentication', async () => {
    const app = createApiApp({
      env: {
        NODE_ENV: 'test',
        SESSION_SECRET: 'test-session-secret-phase6-1234567890',
        DASHBOARD_URL: 'http://localhost:5173',
      },
      useMemoryStore: true,
    });

    const res = await request(app).get('/api/system/health');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });
});
