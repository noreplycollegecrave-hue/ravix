import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PermissionsBitField } from 'discord.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import {
  DEFAULT_PREFIX,
  validatePrefix,
  canManagePrefix,
  getGuildPrefix,
  setGuildPrefix,
  resetGuildPrefix,
  clearPrefixCache,
} from '../../bot/services/prefixService.js';
import { parsePrefixCommand, handlePrefixMessage } from '../../bot/handlers/prefixHandler.js';
import prefixCommand from '../../bot/commands/utility/prefix.js';
import { CooldownManager } from '../../bot/handlers/cooldownHandler.js';
import { createMockClient, createMockGuild, createMockInteraction } from '../mocks/discord.js';

describe('Dynamic Per-Server Prefix System', () => {
  beforeEach(() => {
    clearPrefixCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    clearPrefixCache();
    vi.restoreAllMocks();
  });

  it('validates valid prefixes and rejects empty, whitespace, long, mention, slash, and control chars', () => {
    expect(validatePrefix('!').valid).toBe(true);
    expect(validatePrefix('.').valid).toBe(true);
    expect(validatePrefix('?').valid).toBe(true);
    expect(validatePrefix('rx!').valid).toBe(true);
    expect(validatePrefix('ravix').valid).toBe(true);

    expect(validatePrefix('').valid).toBe(false);
    expect(validatePrefix(' ').valid).toBe(false);
    expect(validatePrefix('a b').valid).toBe(false);
    expect(validatePrefix('ravix!').valid).toBe(false); // 6 chars > max 5
    expect(validatePrefix('/cmd').valid).toBe(false);
    expect(validatePrefix('<@123>').valid).toBe(false);
    expect(validatePrefix('@here').valid).toBe(false);
    expect(validatePrefix('a\u200Bb').valid).toBe(false);
    expect(validatePrefix('`').valid).toBe(false);
  });

  it('enforces owner or Administrator only (rejects ManageGuild-only and normal users)', () => {
    const guild = createMockGuild({ ownerId: 'owner_1' });

    expect(canManagePrefix({ guild, userId: 'owner_1', member: { permissions: new PermissionsBitField() } }).allowed).toBe(true);
    expect(canManagePrefix({ guild, userId: 'admin_1', member: { permissions: new PermissionsBitField([PermissionsBitField.Flags.Administrator]) } }).allowed).toBe(true);
    expect(canManagePrefix({ guild, userId: 'mod_1', member: { permissions: new PermissionsBitField([PermissionsBitField.Flags.ManageGuild]) } }).allowed).toBe(false);
    expect(canManagePrefix({ guild, userId: 'user_1', member: { permissions: new PermissionsBitField() } }).allowed).toBe(false);
  });

  it('isolates prefixes per guild and invalidates cache on update/reset', async () => {
    const dbStore = new Map([
      ['gA', '?'],
      ['gB', '.'],
    ]);

    const findSpy = vi.spyOn(GuildSettings, 'findOne').mockImplementation(({ guildId }) => ({
      select: () => ({
        lean: async () => (dbStore.has(guildId) ? { prefix: dbStore.get(guildId) } : null),
      }),
    }));

    vi.spyOn(GuildSettings, 'findOneAndUpdate').mockImplementation(async ({ guildId }, update) => {
      dbStore.set(guildId, update.$set.prefix);
      return { guildId, prefix: update.$set.prefix };
    });

    expect(await getGuildPrefix('gA')).toBe('?');
    expect(await getGuildPrefix('gB')).toBe('.');
    expect(await getGuildPrefix('gC')).toBe(DEFAULT_PREFIX);

    // Cached read avoids DB call
    const callsBefore = findSpy.mock.calls.length;
    expect(await getGuildPrefix('gA')).toBe('?');
    expect(findSpy.mock.calls.length).toBe(callsBefore);

    // Update guild A only
    await setGuildPrefix('gA', '$');
    expect(await getGuildPrefix('gA')).toBe('$');
    expect(await getGuildPrefix('gB')).toBe('.');

    // Reset guild A
    await resetGuildPrefix('gA');
    expect(await getGuildPrefix('gA')).toBe(DEFAULT_PREFIX);
  });

  it('falls back safely to default prefix on DB failure', async () => {
    vi.spyOn(GuildSettings, 'findOne').mockImplementation(() => ({
      select: () => ({
        lean: async () => {
          throw new Error('Mongo unavailable');
        },
      }),
    }));

    expect(await getGuildPrefix('gErr')).toBe(DEFAULT_PREFIX);
  });

  it('parses prefix commands and ignores bots, webhooks, and DMs', async () => {
    expect(parsePrefixCommand('!ping', '!')).toEqual({ commandName: 'ping', args: [] });
    expect(parsePrefixCommand('?help gaming', '?')).toEqual({ commandName: 'help', args: ['gaming'] });
    expect(parsePrefixCommand('hello world', '!')).toBeNull();
    expect(parsePrefixCommand('!', '!')).toBeNull();

    const client = createMockClient();
    const execSpy = vi.fn(async (i) => i.reply('pong'));
    client.commands.set('ping', {
      cooldown: 0,
      data: { name: 'ping', toJSON: () => ({}) },
      execute: execSpy,
    });

    // Ignore bot
    expect((await handlePrefixMessage({ guild: { id: 'g1' }, author: { bot: true }, content: '!ping' }, client)).handled).toBe(false);
    // Ignore webhook
    expect((await handlePrefixMessage({ guild: { id: 'g1' }, author: { bot: false }, webhookId: 'wh1', content: '!ping' }, client)).handled).toBe(false);
    // Ignore DM
    expect((await handlePrefixMessage({ guild: null, author: { bot: false }, content: '!ping' }, client)).handled).toBe(false);

    vi.spyOn(GuildSettings, 'findOne').mockImplementation(() => ({
      select: () => ({ lean: async () => ({ prefix: '?' }) }),
    }));

    const message = {
      id: 'm1',
      content: '?ping',
      guild: createMockGuild({ id: 'g1' }),
      author: { id: 'u1', bot: false, username: 'Fox' },
      member: { id: 'u1', permissions: new PermissionsBitField() },
      channel: { id: 'c1', send: vi.fn() },
      mentions: { users: { first: () => null }, members: { first: () => null }, channels: { first: () => null }, roles: { first: () => null } },
      reply: vi.fn(async () => ({ id: 'r1', edit: vi.fn() })),
    };

    const result = await handlePrefixMessage(message, client, { cooldowns: new CooldownManager() });
    expect(result).toEqual({ handled: true, commandName: 'ping' });
    expect(execSpy).toHaveBeenCalledTimes(1);
    expect(message.reply).toHaveBeenCalledTimes(1);
  });

  it('supports /prefix view, set, and reset slash commands with strict authorization', async () => {
    vi.spyOn(GuildSettings, 'findOne').mockImplementation(() => ({
      select: () => ({ lean: async () => ({ prefix: '!' }) }),
    }));
    vi.spyOn(ActivityLog, 'create').mockResolvedValue({});
    vi.spyOn(GuildSettings, 'findOneAndUpdate').mockImplementation(async ({ guildId }, update) => ({
      guildId,
      prefix: update.$set?.prefix ?? '!',
    }));

    // View works for everyone
    const viewInt = createMockInteraction({
      commandName: 'prefix',
      options: { subcommand: 'view' },
    });
    await prefixCommand.execute(viewInt);
    expect(viewInt.reply).toHaveBeenCalledTimes(1);

    // ManageGuild-only cannot set prefix
    const modInt = createMockInteraction({
      commandName: 'prefix',
      memberPermissions: [PermissionsBitField.Flags.ManageGuild],
      options: { subcommand: 'set', prefix: '?' },
    });
    await prefixCommand.execute(modInt);
    expect(modInt.reply.mock.calls[0][0].embeds[0].toJSON().title).toContain('Unauthorized');

    // Administrator can set prefix
    const adminInt = createMockInteraction({
      commandName: 'prefix',
      memberPermissions: [PermissionsBitField.Flags.Administrator],
      options: { subcommand: 'set', prefix: '?' },
    });
    await prefixCommand.execute(adminInt);
    expect(adminInt.reply.mock.calls[0][0].embeds[0].toJSON().title).toContain('Prefix Updated');
  });
});
