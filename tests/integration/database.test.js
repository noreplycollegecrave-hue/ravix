import { describe, it, expect, vi, afterEach } from 'vitest';
import Guild from '../../database/models/Guild.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import { ensureGuild, deactivateGuild } from '../../bot/services/guildService.js';

describe('Guild Models & Registration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defines unique index on guildId for Guild and GuildSettings', () => {
    expect(Guild.schema.path('guildId').options.unique).toBe(true);
    expect(GuildSettings.schema.path('guildId').options.unique).toBe(true);
  });

  it('validates required Guild fields', async () => {
    const invalidGuild = new Guild({});
    const err = invalidGuild.validateSync();
    expect(err?.errors?.guildId).toBeDefined();
    expect(err?.errors?.name).toBeDefined();
    expect(err?.errors?.ownerId).toBeDefined();
  });

  it('initializes Phase 1 GuildSettings defaults', () => {
    const settings = new GuildSettings({ guildId: '111111111111111111' });
    expect(settings.prefix).toBe('!');
    expect(settings.language).toBe('en');
    expect(settings.timezone).toBe('UTC');
    expect(settings.welcomeEnabled).toBe(false);
    expect(settings.loggingEnabled).toBe(false);
    expect(settings.gamingEnabled).toBe(true);
    expect(settings.economyEnabled).toBe(true);
    expect(settings.moderationEnabled).toBe(true);
  });

  it('uses $setOnInsert for GuildSettings so existing settings are never overwritten', async () => {
    const guildSpy = vi.spyOn(Guild, 'findOneAndUpdate').mockResolvedValue({ guildId: '111111111111111111' });
    const settingsSpy = vi.spyOn(GuildSettings, 'findOneAndUpdate').mockResolvedValue({ guildId: '111111111111111111' });

    await ensureGuild({
      id: '111111111111111111',
      name: 'Cyber Fox Den',
      ownerId: '222222222222222222',
      memberCount: 42,
    });

    expect(guildSpy).toHaveBeenCalledTimes(1);
    const guildUpdate = guildSpy.mock.calls[0][1];
    expect(guildUpdate.$set.guildName).toBe('Cyber Fox Den');
    expect(guildUpdate.$setOnInsert.joinedAt).toBeInstanceOf(Date);

    expect(settingsSpy).toHaveBeenCalledTimes(1);
    const settingsUpdate = settingsSpy.mock.calls[0][1];
    expect(settingsUpdate.$set).toBeUndefined();
    expect(settingsUpdate.$setOnInsert).toEqual({ guildId: '111111111111111111' });
  });

  it('marks guild inactive on guildDelete without deleting stored data', async () => {
    const spy = vi.spyOn(Guild, 'findOneAndUpdate').mockResolvedValue({ guildId: '111111111111111111', isActive: false });
    await deactivateGuild('111111111111111111');

    expect(spy).toHaveBeenCalledWith(
      { guildId: '111111111111111111' },
      expect.objectContaining({ $set: expect.objectContaining({ isActive: false }) }),
      { new: true }
    );
  });
});
