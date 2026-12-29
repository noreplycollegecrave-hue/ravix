// ============================================================
// RAVIX — Per-Socket Sliding Window Rate Limiter
// ============================================================

const DEFAULT_MAX_EVENTS = 30;
const DEFAULT_WINDOW_MS = 10_000;

export class SocketRateLimiter {
  constructor({ maxEvents = DEFAULT_MAX_EVENTS, windowMs = DEFAULT_WINDOW_MS } = {}) {
    this.maxEvents = maxEvents;
    this.windowMs = windowMs;
    /** @type {Map<string, number[]>} */
    this.buckets = new Map();
  }

  allow(socketId, now = Date.now()) {
    const timestamps = (this.buckets.get(socketId) || []).filter((t) => now - t < this.windowMs);
    if (timestamps.length >= this.maxEvents) {
      this.buckets.set(socketId, timestamps);
      return false;
    }
    timestamps.push(now);
    this.buckets.set(socketId, timestamps);
    return true;
  }

  remove(socketId) {
    this.buckets.delete(socketId);
  }
}
