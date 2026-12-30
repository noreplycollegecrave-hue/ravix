import { describe, it, expect, vi } from 'vitest';
import { PermissionsBitField } from 'discord.js';
import {
  validateEmojiName,
  validateAssetPath,
  getGuildEmojiCapacity,
} from '../../bot/emoji/manager/emojiValidator.js';
import { uploadGuildEmoji } from '../../bot/emoji/manager/emojiUploader.js';
import { EMOJI_ASSET_METADATA } from '../../bot/emoji/registry/emojiMetadata.js';
import { emojiService, formatEmoji } from '../../bot/emoji/services/emojiService.js';
import GuildEmoji from '../../database/models/GuildEmoji.js';

describe('Phase 12 — Smart Emoji Engine & Automated Upload', () => {
  it('verifies all 24 real generated GIF assets exist and pass Discord size/format limits', () => {
    expect(EMOJI_ASSET_METADATA).toHaveLength(24);
    for (const meta of EMOJI_ASSET_METADATA) {
      const check = validateAssetPath(meta.file);
      expect(check.valid, `${meta.file}: ${check.reason}`).toBe(true);
      expect(check.animated).toBe(true);
    }
  });

  it('rejects path traversal, invalid extensions, and invalid emoji names', () => {
    expect(validateAssetPath('../../.env').valid).toBe(false);
    expect(validateAssetPath('package.json').valid).toBe(false);
    expect(validateEmojiName('a').valid).toBe(false);
    expect(validateEmojiName('bad-name!').valid).toBe(false);
    expect(validateEmojiName('ravix_online').valid).toBe(true);
  });

  it('formats static and animated custom emojis accurately and falls back safely', () => {
    expect(formatEmoji({ id: '123456', name: 'diamond', animated: true })).toBe('<a:diamond:123456>');
    expect(formatEmoji({ id: '123456', name: 'diamond', animated: false })).toBe('<:diamond:123456>');
    expect(emojiService.getFormatted('ONLINE', 'nonexistent_guild')).toBeTruthy();
  });

  it('blocks upload when bot lacks ManageExpressions permission or animated slots are full', async () => {
    const noPermGuild = {
      id: '111',
      premiumTier: 0,
      members: { me: { permissions: { has: () => false } } },
      emojis: { fetch: vi.fn(), create: vi.fn() },
    };
    const res1 = await uploadGuildEmoji({
      guild: noPermGuild,
      name: 'ravix_online',
      assetPath: 'assets/emojis/ravix_online.gif',
      persist: false,
    });
    expect(res1.ok).toBe(false);
    expect(res1.code).toBe('MISSING_BOT_PERMISSION');

    const fullEmojis = Array.from({ length: 50 }, (_, i) => ({ id: `${i}`, name: `e${i}`, animated: true }));
    const fullGuild = {
      id: '111',
      premiumTier: 0,
      members: { me: { permissions: { has: (f) => f === PermissionsBitField.Flags.ManageGuildExpressions } } },
      emojis: { fetch: async () => new Map(fullEmojis.map((e) => [e.id, e])), create: vi.fn() },
    };
    const res2 = await uploadGuildEmoji({
      guild: fullGuild,
      name: 'ravix_online',
      assetPath: 'assets/emojis/ravix_online.gif',
      persist: false,
    });
    expect(res2.ok).toBe(false);
    expect(res2.code).toBe('CAPACITY_FULL');
    expect(getGuildEmojiCapacity(fullGuild, fullEmojis).animatedRemaining).toBe(0);
  });

  it('uploads approved GIF via mocked guild.emojis.create and enforces unique DB index', async () => {
    const createFn = vi.fn(async () => ({ id: '999888777', name: 'ravix_online', animated: true, available: true }));
    const guild = {
      id: '111',
      premiumTier: 0,
      members: { me: { permissions: { has: () => true } } },
      emojis: { fetch: async () => new Map(), create: createFn },
    };

    const res = await uploadGuildEmoji({
      guild,
      name: 'ravix_online',
      assetPath: 'assets/emojis/ravix_online.gif',
      registryKey: 'ONLINE',
      persist: false,
    });

    expect(res.ok).toBe(true);
    expect(res.formatted).toBe('<a:ravix_online:999888777>');
    expect(createFn).toHaveBeenCalledTimes(1);

    const hasUnique = GuildEmoji.schema
      .indexes()
      .some(([fields, opts]) => fields.guildId === 1 && fields.name === 1 && opts?.unique);
    expect(hasUnique).toBe(true);
  });
});
