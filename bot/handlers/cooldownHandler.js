// ============================================================
// RAVIX — Reusable Cooldown Manager
// ============================================================
// NOTE: Cooldown state is stored in memory for single-instance Phase 1 deployments.
// Distributed cooldown persistence (e.g. Redis) should be introduced when scaling
// across multiple bot instances or shards.

import { formatCooldown } from '../utils/formatters.js';

const DEFAULT_COOLDOWN_SECONDS = 3;
const DEFAULT_MAX_ENTRIES = 10_000;
const CLEANUP_INTERVAL_MS = 60_000;

export class CooldownManager {
  constructor({ maxEntries = DEFAULT_MAX_ENTRIES, cleanupIntervalMs = CLEANUP_INTERVAL_MS } = {}) {
    this.maxEntries = maxEntries;
    this.cleanupIntervalMs = cleanupIntervalMs;
    /** @type {Map<string, number>} key -> expiry timestamp (ms) */
    this.entries = new Map();
    this.cleanupTimer = null;
  }

  /**
   * Builds a stable cooldown key scoped by command, user, and optionally guild.
   */
  buildKey({ commandName, userId, guildId = null, scope = 'user' }) {
    if (scope === 'guild' && guildId) {
      return `${commandName}:guild:${guildId}:user:${userId}`;
    }
    return `${commandName}:user:${userId}`;
  }

  /**
   * Checks and optionally records a cooldown atomically.
   * Returns { allowed: boolean, remainingMs: number, retryAfter: string }.
   */
  check({
    commandName,
    userId,
    guildId = null,
    cooldownSeconds = DEFAULT_COOLDOWN_SECONDS,
    scope = 'user',
    now = Date.now(),
  }) {
    const durationMs = Math.max(0, Number(cooldownSeconds) || 0) * 1000;
    if (durationMs === 0) {
      return { allowed: true, remainingMs: 0, retryAfter: '0.0s' };
    }

    const key = this.buildKey({ commandName, userId, guildId, scope });
    const expiry = this.entries.get(key);

    if (expiry && now < expiry) {
      const remainingMs = expiry - now;
      return {
        allowed: false,
        remainingMs,
        retryAfter: formatCooldown(remainingMs),
      };
    }

    // Prevent unbounded memory growth
    if (this.entries.size >= this.maxEntries) {
      this.cleanup(now);
      if (this.entries.size >= this.maxEntries) {
        const oldestKey = this.entries.keys().next().value;
        if (oldestKey !== undefined) this.entries.delete(oldestKey);
      }
    }

    this.entries.set(key, now + durationMs);
    return { allowed: true, remainingMs: 0, retryAfter: '0.0s' };
  }

  /**
   * Removes expired cooldown records from memory.
   */
  cleanup(now = Date.now()) {
    let removed = 0;
    for (const [key, expiry] of this.entries.entries()) {
      if (now >= expiry) {
        this.entries.delete(key);
        removed++;
      }
    }
    return removed;
  }

  startAutoCleanup() {
    if (this.cleanupTimer) return;
    this.cleanupTimer = setInterval(() => this.cleanup(), this.cleanupIntervalMs);
    if (typeof this.cleanupTimer.unref === 'function') {
      this.cleanupTimer.unref();
    }
  }

  stopAutoCleanup() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  clear() {
    this.entries.clear();
  }

  get size() {
    return this.entries.size;
  }
}

export const cooldownManager = new CooldownManager();

export function checkCooldown(options) {
  return cooldownManager.check(options);
}
