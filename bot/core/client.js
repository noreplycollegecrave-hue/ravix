// ============================================================
// RAVIX — Singleton Discord Client & Health Status Service
// ============================================================

import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import { getConnectionStatus } from '../../database/connect.js';
import logger from '../utils/logger.js';

let singletonClient = null;
let loginInFlight = null;
let hasLoggedIn = false;
let botReady = false;
let gatewayState = 'disconnected';
let readyAt = null;

/**
 * Builds the explicit, least-privilege list of Gateway Intents.
 * MessageContent is intentionally NOT enabled by default.
 */
export function resolveIntents({
  enableGuildMembers = process.env.ENABLE_GUILD_MEMBERS_INTENT === 'true',
  enableGuildMessages = process.env.ENABLE_GUILD_MESSAGES_INTENT === 'true',
  enablePrefixCommands = process.env.ENABLE_PREFIX_COMMANDS === 'true',
  enableMessageContent = process.env.ENABLE_MESSAGE_CONTENT_INTENT === 'true',
} = {}) {
  const intents = [GatewayIntentBits.Guilds];

  if (enableGuildMembers) {
    intents.push(GatewayIntentBits.GuildMembers);
  }
  if (enableGuildMessages || enablePrefixCommands) {
    intents.push(GatewayIntentBits.GuildMessages);
  }
  if (enableMessageContent || enablePrefixCommands) {
    intents.push(GatewayIntentBits.MessageContent);
  }

  return intents;
}

/**
 * Returns the singleton Discord client, creating it on first call.
 */
export function createClient(options = {}) {
  if (singletonClient) {
    return singletonClient;
  }

  const intents = options.intents ?? resolveIntents(options);
  const partials = options.partials ?? [Partials.Channel];

  const client = new Client({
    intents,
    partials,
  });

  client.commands = new Collection();
  client.commandPaths = new Map();
  client.cooldowns = new Collection();
  client.activeGames = new Collection();
  client.loadedEvents = new Set();

  // Connection lifecycle tracking
  client.on('shardDisconnect', (event, shardId) => {
    gatewayState = 'disconnected';
    botReady = false;
    logger.warn({ shardId, code: event?.code }, 'Discord shard disconnected');
  });

  client.on('shardReconnecting', (shardId) => {
    gatewayState = 'reconnecting';
    logger.info({ shardId }, 'Discord shard reconnecting');
  });

  client.on('shardResume', (shardId, replayedEvents) => {
    gatewayState = 'connected';
    botReady = true;
    logger.info({ shardId, replayedEvents }, 'Discord shard resumed');
  });

  singletonClient = client;
  return singletonClient;
}

export function getClient() {
  return singletonClient;
}

export function markBotReady(client = singletonClient) {
  botReady = true;
  gatewayState = 'connected';
  readyAt = new Date();
  if (client) {
    client.ravixReady = true;
  }
}

export function isBotReady() {
  return botReady;
}

/**
 * Safely logs in once, guarding against duplicate login attempts.
 */
export async function loginClient(client, token = process.env.DISCORD_TOKEN) {
  if (!client) throw new Error('Discord client has not been initialized');
  if (!token) throw new Error('DISCORD_TOKEN is required to log in');

  if (hasLoggedIn) {
    logger.warn('Duplicate login attempt ignored — client is already logged in');
    return client.token;
  }
  if (loginInFlight) {
    return loginInFlight;
  }

  gatewayState = 'connecting';
  loginInFlight = client
    .login(token)
    .then((res) => {
      hasLoggedIn = true;
      return res;
    })
    .catch((err) => {
      gatewayState = 'disconnected';
      throw err;
    })
    .finally(() => {
      loginInFlight = null;
    });

  return loginInFlight;
}

/**
 * Returns internal bot + database health snapshot (no secrets exposed).
 */
export function getBotStatus(client = singletonClient) {
  const db = getConnectionStatus();
  const wsPing = client?.ws?.ping ?? null;
  const guildCount = client?.guilds?.cache?.size ?? 0;
  const commandCount = client?.commands?.size ?? 0;
  const uptimeMs = client?.uptime ?? (readyAt ? Date.now() - readyAt.getTime() : 0);

  return {
    status: botReady && db.isConnected ? 'healthy' : 'degraded',
    bot: {
      connected: botReady,
      gatewayState,
      pingMs: typeof wsPing === 'number' && wsPing >= 0 ? Math.round(wsPing) : null,
      uptimeMs,
      readyAt: readyAt ? readyAt.toISOString() : null,
      guildCount,
      commandCount,
    },
    database: {
      connected: db.isConnected,
      state: db.state,
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Resets singleton state (used in tests and shutdown).
 */
export function resetClientState() {
  singletonClient = null;
  loginInFlight = null;
  hasLoggedIn = false;
  botReady = false;
  gatewayState = 'disconnected';
  readyAt = null;
}
