import { describe, it, expect } from 'vitest';
import { calculateEloUpdate, getRankTier } from '../../bot/games/competitive/ratingEngine.js';
import { generateSingleEliminationBracket, generateRoundRobinSchedule } from '../../bot/games/competitive/bracketEngine.js';
import { findBestMatch, canJoinQueue } from '../../bot/games/competitive/matchmakingEngine.js';
import { validateTradeOffer, canCompleteTrade } from '../../bot/games/competitive/tradeEngine.js';
import PlayerRating from '../../database/models/PlayerRating.js';
import Clan from '../../database/models/Clan.js';
import BattlePassProgress from '../../database/models/BattlePassProgress.js';
import Trade from '../../database/models/Trade.js';
import { loadCommands } from '../../bot/core/commandLoader.js';
import { createMockClient } from '../mocks/discord.js';

describe('Phase 8 — RAVIX Arena Competitive Systems', () => {
  it('calculates Elo rating updates, floor protection, and rank tiers', () => {
    expect(getRankTier(800)).toBe('Bronze');
    expect(getRankTier(1000)).toBe('Silver');
    expect(getRankTier(1200)).toBe('Gold');
    expect(getRankTier(1400)).toBe('Platinum');
    expect(getRankTier(1700)).toBe('Diamond');
    expect(getRankTier(2000)).toBe('Master');
    expect(getRankTier(2300)).toBe('Champion');

    const win = calculateEloUpdate({ ratingA: 1000, ratingB: 1000, outcome: 1 });
    expect(win.deltaA).toBe(16);
    expect(win.deltaB).toBe(-16);

    const floor = calculateEloUpdate({ ratingA: 105, ratingB: 105, outcome: 0 });
    expect(floor.ratingA).toBe(100);
  });

  it('generates single-elimination brackets (with BYEs) and round-robin schedules', () => {
    const players = [
      { userId: 'u1', username: 'A' },
      { userId: 'u2', username: 'B' },
      { userId: 'u3', username: 'C' },
    ];

    const se = generateSingleEliminationBracket(players);
    expect(se[0].matches).toHaveLength(2);
    expect(se[0].matches.some((m) => m.player2.isBye)).toBe(true);

    const rr = generateRoundRobinSchedule(players);
    expect(rr).toHaveLength(3);

    expect(() => generateSingleEliminationBracket([players[0], players[0]])).toThrow(/Duplicate/);
  });

  it('matches compatible players by expanding rating window and blocks self-matching', () => {
    const now = 1_000_000;
    const queue = [
      { userId: 'u1', guildId: 'g1', gameType: 'rps', rating: 1000, joinedAt: now },
      { userId: 'u2', guildId: 'g1', gameType: 'rps', rating: 1400, joinedAt: now },
    ];
    expect(canJoinQueue(queue, 'u1')).toBe(false);
    expect(canJoinQueue(queue, 'u3')).toBe(true);
    expect(findBestMatch(queue, { baseMaxDiff: 150, expandPerMinute: 50, now })).toBeNull();
    expect(findBestMatch(queue, { baseMaxDiff: 150, expandPerMinute: 50, now: now + 6 * 60_000 })).not.toBeNull();
  });

  it('validates trade ownership, quantities, mutual consent, and expiration', () => {
    const ok = validateTradeOffer({
      senderId: 'u1',
      recipientId: 'u2',
      senderItems: [{ itemId: 'crown', quantity: 1 }],
      recipientItems: [{ itemId: 'shield', quantity: 1 }],
      senderInventory: [{ itemId: 'crown', quantity: 2 }],
      recipientInventory: [{ itemId: 'shield', quantity: 1 }],
    });
    expect(ok.valid).toBe(true);

    expect(validateTradeOffer({
      senderId: 'u1',
      recipientId: 'u1',
      senderItems: [{ itemId: 'crown', quantity: 1 }],
      senderInventory: [{ itemId: 'crown', quantity: 1 }],
    }).valid).toBe(false);

    expect(validateTradeOffer({
      senderId: 'u1',
      recipientId: 'u2',
      senderItems: [{ itemId: 'crown', quantity: 5 }],
      senderInventory: [{ itemId: 'crown', quantity: 1 }],
    }).valid).toBe(false);

    expect(canCompleteTrade({ status: 'pending', senderAccepted: true, recipientAccepted: false, expiresAt: new Date(Date.now() + 60_000) }).allowed).toBe(false);
    expect(canCompleteTrade({ status: 'pending', senderAccepted: true, recipientAccepted: true, expiresAt: new Date(Date.now() - 1000) }).allowed).toBe(false);
    expect(canCompleteTrade({ status: 'pending', senderAccepted: true, recipientAccepted: true, expiresAt: new Date(Date.now() + 60_000) }).allowed).toBe(true);
  });

  it('enforces unique indexes on Arena models and loads all commands with zero duplicates', async () => {
    expect(Trade.schema.path('tradeId').options.unique).toBe(true);
    expect(PlayerRating.schema.indexes().some(([f, o]) => f.guildId === 1 && f.userId === 1 && f.gameType === 1 && o?.unique)).toBe(true);
    expect(Clan.schema.indexes().some(([f, o]) => f.guildId === 1 && f.tag === 1 && o?.unique)).toBe(true);
    expect(BattlePassProgress.schema.indexes().some(([f, o]) => f.guildId === 1 && f.userId === 1 && f.seasonId === 1 && o?.unique)).toBe(true);

    const client = createMockClient();
    const loaded = await loadCommands(client);
    expect(loaded.duplicates).toHaveLength(0);
    expect(loaded.rejected).toHaveLength(0);
    expect(loaded.loaded.length).toBeGreaterThanOrEqual(60);
  });
});
