import { describe, it, expect } from 'vitest';
import { CooldownManager } from '../../bot/handlers/cooldownHandler.js';

describe('Cooldown Manager', () => {
  it('allows first execution and blocks repeated execution within cooldown', () => {
    const mgr = new CooldownManager();
    const t0 = 1_000_000;

    const first = mgr.check({ commandName: 'ping', userId: 'u1', cooldownSeconds: 5, now: t0 });
    const second = mgr.check({ commandName: 'ping', userId: 'u1', cooldownSeconds: 5, now: t0 + 1000 });

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(false);
    expect(second.remainingMs).toBe(4000);
  });

  it('allows execution after cooldown expires', () => {
    const mgr = new CooldownManager();
    const t0 = 1_000_000;

    mgr.check({ commandName: 'ping', userId: 'u1', cooldownSeconds: 3, now: t0 });
    const after = mgr.check({ commandName: 'ping', userId: 'u1', cooldownSeconds: 3, now: t0 + 3001 });

    expect(after.allowed).toBe(true);
  });

  it('tracks different users independently', () => {
    const mgr = new CooldownManager();
    const t0 = 1_000_000;

    expect(mgr.check({ commandName: 'ping', userId: 'u1', cooldownSeconds: 10, now: t0 }).allowed).toBe(true);
    expect(mgr.check({ commandName: 'ping', userId: 'u2', cooldownSeconds: 10, now: t0 + 100 }).allowed).toBe(true);
  });

  it('cleans up expired entries', () => {
    const mgr = new CooldownManager();
    const t0 = 1_000_000;

    mgr.check({ commandName: 'ping', userId: 'u1', cooldownSeconds: 2, now: t0 });
    mgr.check({ commandName: 'help', userId: 'u2', cooldownSeconds: 10, now: t0 });

    const removed = mgr.cleanup(t0 + 5000);
    expect(removed).toBe(1);
    expect(mgr.size).toBe(1);
  });
});
