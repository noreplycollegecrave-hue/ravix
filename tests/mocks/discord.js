// ============================================================
// RAVIX — Discord.js Test Mocks
// ============================================================

import { vi } from 'vitest';
import { Collection, PermissionsBitField } from 'discord.js';
import { EventEmitter } from 'events';

export function createMockClient(overrides = {}) {
  const emitter = new EventEmitter();
  emitter.commands = new Collection();
  emitter.commandPaths = new Map();
  emitter.cooldowns = new Collection();
  emitter.activeGames = new Collection();
  emitter.loadedEvents = new Set();
  emitter.ws = { ping: 42 };
  emitter.uptime = 125_000;
  emitter.guilds = { cache: new Collection() };
  emitter.user = {
    id: '123456789012345678',
    tag: 'RAVIX#0001',
    username: 'RAVIX',
    displayAvatarURL: vi.fn(() => 'https://example.com/ravix.png'),
    setPresence: vi.fn(),
    setActivity: vi.fn(),
  };
  emitter.destroy = vi.fn();
  return Object.assign(emitter, overrides);
}

export function createMockGuild(overrides = {}) {
  const channels = new Collection([
    ['ch1', { id: 'ch1', name: 'general', isTextBased: () => true }],
    ['ch2', { id: 'ch2', name: 'gaming', isTextBased: () => true }],
  ]);

  const roles = new Collection([
    ['111111111111111111', { id: '111111111111111111', name: '@everyone', position: 0 }],
    ['222222222222222222', { id: '222222222222222222', name: 'Gamer', position: 2 }],
    ['333333333333333333', { id: '333333333333333333', name: 'VIP', position: 5 }],
  ]);

  return {
    id: '111111111111111111',
    name: 'RAVIX Test Server',
    ownerId: '999999999999999999',
    memberCount: 150,
    createdTimestamp: Date.UTC(2024, 0, 1),
    iconURL: vi.fn(() => 'https://example.com/guild.png'),
    channels: { cache: channels },
    roles: { cache: roles },
    members: {
      cache: new Collection(),
      me: {
        permissions: new PermissionsBitField([
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.EmbedLinks,
        ]),
      },
    },
    ...overrides,
  };
}

export function createMockInteraction({
  commandName = 'ping',
  userId = '444444444444444444',
  username = 'TestFox',
  guild = createMockGuild(),
  memberPermissions = [],
  appPermissions = null,
  options = {},
  customId = '',
  values = [],
  isChatInputCommand = true,
  isButton = false,
  isStringSelectMenu = false,
  replied = false,
  deferred = false,
} = {}) {
  const user = {
    id: userId,
    username,
    tag: `${username}#0001`,
    createdTimestamp: Date.UTC(2022, 5, 15),
    displayAvatarURL: vi.fn(() => 'https://example.com/user.png'),
  };

  const member = guild
    ? {
        id: userId,
        joinedTimestamp: Date.UTC(2024, 3, 10),
        permissions: new PermissionsBitField(memberPermissions),
        roles: {
          cache: new Collection([
            ['111111111111111111', { id: '111111111111111111', name: '@everyone', position: 0 }],
            ['222222222222222222', { id: '222222222222222222', name: 'Gamer', position: 2 }],
          ]),
        },
      }
    : null;

  const interaction = {
    commandName,
    customId,
    values,
    user,
    member,
    guild,
    guildId: guild?.id ?? null,
    memberPermissions: guild ? new PermissionsBitField(memberPermissions) : null,
    appPermissions: appPermissions
      ? new PermissionsBitField(appPermissions)
      : guild?.members?.me?.permissions ?? null,
    replied,
    deferred,
    inGuild: () => Boolean(guild),
    isChatInputCommand: () => isChatInputCommand,
    isButton: () => isButton,
    isStringSelectMenu: () => isStringSelectMenu,
    isModalSubmit: () => false,
    options: {
      getString: vi.fn((key) => options[key] ?? null),
      getUser: vi.fn((key) => options[key] ?? null),
      getMember: vi.fn((key) => options[key] ?? null),
      getInteger: vi.fn((key) => options[key] ?? null),
      getBoolean: vi.fn((key) => options[key] ?? null),
      getChannel: vi.fn((key) => options[key] ?? null),
      getSubcommand: vi.fn(() => options.subcommand ?? null),
    },
    reply: vi.fn(async function () {
      this.replied = true;
      return { id: 'msg1' };
    }),
    editReply: vi.fn(async function () {
      this.replied = true;
      return { id: 'msg1' };
    }),
    followUp: vi.fn(async () => ({ id: 'msg2' })),
    deferReply: vi.fn(async function () {
      this.deferred = true;
    }),
    update: vi.fn(async function () {
      this.replied = true;
    }),
  };

  return interaction;
}
