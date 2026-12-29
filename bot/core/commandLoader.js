// ============================================================
// RAVIX — Dynamic Slash-Command Loader
// ============================================================

import { Collection } from 'discord.js';
import { readdirSync, statSync } from 'fs';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_COMMANDS_DIR = path.join(__dirname, '../commands');

const COMMAND_NAME_REGEX = /^[-_\p{L}\p{N}]{1,32}$/u;

/**
 * Validates that a command module follows the Phase 1 command interface.
 * Returns { valid: boolean, name?: string, errors: string[] }.
 */
export function validateCommandModule(command, filePath = 'unknown') {
  const errors = [];

  if (!command || typeof command !== 'object') {
    return { valid: false, errors: [`${filePath}: command must export a default object`] };
  }

  if (!command.data || typeof command.data.toJSON !== 'function') {
    errors.push(`${filePath}: missing valid SlashCommandBuilder "data" export`);
  }

  const name = command.data?.name;
  if (!name || typeof name !== 'string') {
    errors.push(`${filePath}: command data is missing a valid string "name"`);
  } else if (name !== name.toLowerCase() || !COMMAND_NAME_REGEX.test(name)) {
    errors.push(`${filePath}: invalid command name "${name}" (must be 1-32 lowercase chars)`);
  }

  if (typeof command.execute !== 'function') {
    errors.push(`${filePath}: missing async "execute" function`);
  }

  if (command.cooldown !== undefined && (typeof command.cooldown !== 'number' || command.cooldown < 0)) {
    errors.push(`${filePath}: optional "cooldown" must be a non-negative number`);
  }

  if (command.permissions !== undefined && !Array.isArray(command.permissions)) {
    errors.push(`${filePath}: optional "permissions" must be an array`);
  }

  if (command.guildOnly !== undefined && typeof command.guildOnly !== 'boolean') {
    errors.push(`${filePath}: optional "guildOnly" must be a boolean`);
  }

  return { valid: errors.length === 0, name, errors };
}

/**
 * Recursively discovers all .js files within a directory.
 */
export function discoverJsFiles(dirPath) {
  const results = [];
  if (!statSync(dirPath, { throwIfNoEntry: false })?.isDirectory()) {
    return results;
  }

  for (const entry of readdirSync(dirPath)) {
    const fullPath = path.join(dirPath, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      results.push(...discoverJsFiles(fullPath));
    } else if (entry.endsWith('.js')) {
      results.push(fullPath);
    }
  }

  return results.sort();
}

/**
 * Discovers, validates, and loads all slash commands into client.commands.
 * Detects duplicates and skips invalid modules safely without crashing.
 */
export async function loadCommands(client, commandsDir = DEFAULT_COMMANDS_DIR) {
  if (!client.commands) client.commands = new Collection();
  if (!client.commandPaths) client.commandPaths = new Map();
  if (!client.cooldowns) client.cooldowns = new Collection();

  const files = discoverJsFiles(commandsDir);
  const loaded = [];
  const rejected = [];
  const duplicates = [];

  for (const filePath of files) {
    try {
      const mod = await import(pathToFileURL(filePath).href);
      const command = mod.default;
      const validation = validateCommandModule(command, filePath);

      if (!validation.valid) {
        logger.warn({ filePath, errors: validation.errors }, 'Skipping invalid command module');
        rejected.push({ filePath, errors: validation.errors });
        continue;
      }

      if (client.commands.has(validation.name)) {
        const existingPath = client.commandPaths.get(validation.name);
        logger.error(
          { command: validation.name, filePath, existingPath },
          'Duplicate command name detected — skipping duplicate'
        );
        duplicates.push({ name: validation.name, filePath, existingPath });
        continue;
      }

      const category = path.relative(commandsDir, path.dirname(filePath)) || 'root';
      command.category = command.category || category;

      client.commands.set(validation.name, command);
      client.commandPaths.set(validation.name, filePath);
      loaded.push(validation.name);
      logger.debug({ command: validation.name, category }, 'Loaded slash command');
    } catch (err) {
      logger.error({ filePath, err: err.message }, 'Failed to import command module');
      rejected.push({ filePath, errors: [err.message] });
    }
  }

  logger.info(
    { loadedCount: loaded.length, rejectedCount: rejected.length, duplicateCount: duplicates.length },
    'Slash command loading complete'
  );

  return { commands: client.commands, loaded, rejected, duplicates };
}

/**
 * Safely reloads a single already-registered command module by name.
 */
export async function reloadCommand(client, commandName) {
  const filePath = client.commandPaths?.get(commandName);
  if (!filePath) {
    throw new Error(`Command "${commandName}" is not registered.`);
  }

  const cacheBustUrl = `${pathToFileURL(filePath).href}?update=${Date.now()}`;
  const mod = await import(cacheBustUrl);
  const command = mod.default;
  const validation = validateCommandModule(command, filePath);

  if (!validation.valid) {
    throw new Error(`Invalid reloaded command: ${validation.errors.join('; ')}`);
  }

  client.commands.set(validation.name, command);
  logger.info({ command: validation.name, filePath }, 'Reloaded slash command');
  return command;
}
