// ============================================================
// RAVIX — Prefix Message Command Adapter
// ============================================================

import { getGuildPrefix } from '../services/prefixService.js';
import { checkCommandPermissions } from './permissionHandler.js';
import { cooldownManager } from './cooldownHandler.js';
import { getSafeErrorMessage } from '../core/interactionHandler.js';
import { sendError } from '../utils/response.js';
import logger from '../utils/logger.js';

/**
 * Parses a message starting with `prefix` into { commandName, args }.
 * Returns null if the message does not match or contains no command name.
 */
export function parsePrefixCommand(content, prefix) {
  if (typeof content !== 'string' || typeof prefix !== 'string' || !prefix) {
    return null;
  }
  if (!content.startsWith(prefix)) {
    return null;
  }

  const withoutPrefix = content.slice(prefix.length).trim();
  if (!withoutPrefix) return null;

  const parts = withoutPrefix.split(/\s+/);
  const commandName = parts.shift()?.toLowerCase();
  if (!commandName) return null;

  return { commandName, args: parts };
}

/**
 * Builds a lightweight interaction-compatible adapter around a Discord Message
 * so existing slash command modules can execute unchanged for prefix invocations.
 */
export function createMessageInteractionAdapter(message, commandName, args = []) {
  let sentReply = null;
  const adapter = {
    id: message.id,
    commandName,
    args,
    user: message.author,
    member: message.member,
    guild: message.guild,
    guildId: message.guild?.id ?? null,
    channel: message.channel,
    channelId: message.channel?.id ?? null,
    memberPermissions: message.member?.permissions ?? null,
    appPermissions: message.guild?.members?.me?.permissions ?? null,
    replied: false,
    deferred: false,
    isPrefixInvocation: true,
    inGuild: () => Boolean(message.guild),
    options: {
      getString: (name) => (name === 'prefix' || name === 'category' || name === 'command' ? args[0] ?? null : null),
      getSubcommand: () => (commandName === 'prefix' ? (args[0]?.toLowerCase() ?? 'view') : null),
      getUser: () => message.mentions?.users?.first?.() ?? null,
      getMember: () => message.mentions?.members?.first?.() ?? null,
      getInteger: () => null,
      getBoolean: () => null,
      getChannel: () => message.mentions?.channels?.first?.() ?? null,
      getRole: () => message.mentions?.roles?.first?.() ?? null,
    },
    reply: async (payload) => {
      const opts = typeof payload === 'string' ? { content: payload } : { ...payload };
      delete opts.flags;
      delete opts.ephemeral;
      sentReply = await message.reply(opts);
      adapter.replied = true;
      return sentReply;
    },
    editReply: async (payload) => {
      const opts = typeof payload === 'string' ? { content: payload } : { ...payload };
      delete opts.flags;
      delete opts.ephemeral;
      if (sentReply?.edit) {
        sentReply = await sentReply.edit(opts);
        adapter.replied = true;
        return sentReply;
      }
      return adapter.reply(opts);
    },
    followUp: async (payload) => {
      const opts = typeof payload === 'string' ? { content: payload } : { ...payload };
      delete opts.flags;
      delete opts.ephemeral;
      return message.channel.send(opts);
    },
    deferReply: async () => {
      adapter.deferred = true;
    },
  };

  return adapter;
}

/**
 * Handles an incoming Discord message for dynamic per-guild prefix commands.
 * Returns { handled: boolean, commandName?: string }.
 */
export async function handlePrefixMessage(
  message,
  client,
  { cooldowns = cooldownManager, env = process.env } = {}
) {
  if (!message || !client) return { handled: false };
  // Ignore DMs, bots, and webhooks
  if (!message.guild || message.author?.bot || message.webhookId) {
    return { handled: false };
  }

  const content = message.content ?? '';
  if (!content) return { handled: false };

  const prefix = await getGuildPrefix(message.guild.id);
  const parsed = parsePrefixCommand(content, prefix);
  if (!parsed) return { handled: false };

  const command = client.commands?.get(parsed.commandName);
  if (!command) return { handled: false };

  // Build adapter with special support for `<prefix>prefix set <new>`
  const adapterArgs =
    parsed.commandName === 'prefix' && parsed.args[0]?.toLowerCase() === 'set'
      ? [parsed.args[0], parsed.args[1]]
      : parsed.args;

  const adapter = createMessageInteractionAdapter(message, parsed.commandName, adapterArgs);
  if (parsed.commandName === 'prefix' && parsed.args[0]?.toLowerCase() === 'set') {
    adapter.options.getString = (name) => (name === 'prefix' ? parsed.args[1] ?? '' : null);
  }

  // Permission & context enforcement
  const permResult = checkCommandPermissions(adapter, command, { env });
  if (!permResult.allowed) {
    await sendError(adapter, permResult.title, permResult.reason, { ephemeral: false });
    return { handled: true, commandName: parsed.commandName };
  }

  // Cooldown enforcement
  const cooldownResult = cooldowns.check({
    commandName: command.data.name,
    userId: message.author.id,
    guildId: message.guild.id,
    cooldownSeconds: command.cooldown ?? 3,
    scope: command.cooldownScope ?? 'user',
  });

  if (!cooldownResult.allowed) {
    await sendError(
      adapter,
      'Slow Down!',
      `Please wait **${cooldownResult.retryAfter}** before using \`${prefix}${command.data.name}\` again.`,
      { ephemeral: false }
    );
    return { handled: true, commandName: parsed.commandName };
  }

  try {
    await command.execute(adapter, client);
    logger.info(
      { command: command.data.name, mode: 'prefix', prefix, guildId: message.guild.id, userId: message.author.id },
      'Prefix command executed'
    );
  } catch (err) {
    logger.error(
      { command: command.data.name, mode: 'prefix', guildId: message.guild.id, err: err.message },
      'Error executing prefix command'
    );
    await sendError(adapter, 'Command Error', getSafeErrorMessage(err), { ephemeral: false });
  }

  return { handled: true, commandName: parsed.commandName };
}
