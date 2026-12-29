import { describe, it, expect, beforeEach } from 'vitest';
import { evaluateEscalation } from '../../bot/services/moderation/warningService.js';
import { evaluateMessageContent } from '../../bot/services/moderation/automodService.js';
import { evaluateMemberJoin, resetJoinTracker } from '../../bot/services/moderation/antiRaidService.js';
import { isGuildLockedDown, resetLockdownState } from '../../bot/services/moderation/lockdownService.js';

describe('Phase 3 Moderation, AutoMod & Anti-Raid', () => {
  beforeEach(() => {
    resetJoinTracker();
    resetLockdownState();
  });

  it('triggers configurable warning escalation thresholds', () => {
    expect(evaluateEscalation(1)).toBeNull();
    expect(evaluateEscalation(3)).toMatchObject({ action: 'timeout', durationMs: 10 * 60_000 });
    expect(evaluateEscalation(5)).toMatchObject({ action: 'timeout', durationMs: 60 * 60_000 });
    expect(evaluateEscalation(7)).toMatchObject({ action: 'review' });
  });

  it('detects blocked words, invites, blocked domains, caps, mentions, and respects exemptions', () => {
    const config = {
      enabled: true,
      wordFilter: { enabled: true, words: ['badword'], action: 'delete' },
      linkFilter: { enabled: true, blockInvites: true, blockedDomains: ['evil.example'], allowedDomains: ['safe.evil.example'] },
      capsFilter: { enabled: true, minLength: 10, thresholdPercent: 75 },
      mentionFilter: { enabled: true, maxUserMentions: 3, maxRoleMentions: 2, blockEveryone: true },
      exemptRoles: ['exempt_role'],
      exemptChannels: ['exempt_ch'],
    };

    expect(evaluateMessageContent({ content: 'hello this is a BADWORD', config }).rule).toBe('word_filter');
    expect(evaluateMessageContent({ content: 'join discord.gg/abc123', config }).rule).toBe('invite_filter');
    expect(evaluateMessageContent({ content: 'check https://evil.example/x', config }).rule).toBe('link_filter');
    expect(evaluateMessageContent({ content: 'check https://safe.evil.example/x', config }).flagged).toBe(false);
    expect(evaluateMessageContent({ content: 'THIS IS ALL CAPS RIGHT NOW', config }).rule).toBe('caps_filter');
    expect(evaluateMessageContent({ content: 'hi', userMentionCount: 5, config }).rule).toBe('mention_spam_users');
    expect(evaluateMessageContent({ content: 'hi', mentionsEveryone: true, config }).rule).toBe('mention_everyone');
    expect(evaluateMessageContent({ content: 'badword', roleIds: ['exempt_role'], config }).flagged).toBe(false);
    expect(evaluateMessageContent({ content: 'badword', channelId: 'exempt_ch', config }).flagged).toBe(false);
    expect(evaluateMessageContent({ content: 'badword', isAdmin: true, config }).flagged).toBe(false);
  });

  it('detects anti-raid join bursts and young accounts without banning', () => {
    const now = 1_000_000;
    const cfg = { enabled: true, joinThreshold: 3, windowMs: 10_000, minAccountAgeHours: 24 };

    const r1 = evaluateMemberJoin({ guildId: 'g1', userId: 'u1', accountCreatedAt: new Date(now - 3_600_000), config: cfg, now });
    expect(r1.raidDetected).toBe(false);
    expect(r1.suspiciousAccount).toBe(true);

    evaluateMemberJoin({ guildId: 'g1', userId: 'u2', accountCreatedAt: new Date(now - 86400_000 * 10), config: cfg, now: now + 100 });
    const r3 = evaluateMemberJoin({ guildId: 'g1', userId: 'u3', accountCreatedAt: new Date(now - 86400_000 * 10), config: cfg, now: now + 200 });
    expect(r3.raidDetected).toBe(true);
    expect(r3.recommendedAction).toBe('alert_and_lockdown');
  });

  it('reports inactive lockdown cleanly by default', () => {
    expect(isGuildLockedDown('g1')).toBe(false);
  });
});
