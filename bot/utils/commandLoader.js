import { Collection } from 'discord.js';
import { readdirSync, statSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from './logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const commandsDir = path.join(__dirname, '../commands');

/**
 * Recursively loads all command files from the commands directory.
 * Each command file must export a default object with { data, execute }.
 */
export async function loadCommands(client) {
  client.commands = new Collection();
  client.cooldowns = new Collection();

  const categories = readdirSync(commandsDir);

  for (const category of categories) {
    const categoryPath = path.join(commandsDir, category);
    if (!statSync(categoryPath).isDirectory()) continue;

    const files = readdirSync(categoryPath).filter((f) => f.endsWith('.js'));

    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      try {
        const { default: command } = await import(`file://${filePath}`);

        if (!command?.data || !command?.execute) {
          logger.warn(`Command at ${filePath} is missing data or execute export`);
          continue;
        }

        client.commands.set(command.data.name, command);
        logger.debug(`Loaded command: ${command.data.name} [${category}]`);
      } catch (err) {
        logger.error(`Failed to load command ${file}: ${err.message}`);
      }
    }
  }

  logger.info(`✅ Loaded ${client.commands.size} commands`);
  return client.commands;
}

/**
 * Loads all event files from the events directory.
 */
export async function loadEvents(client) {
  const eventsDir = path.join(__dirname, '../events');
  const files = readdirSync(eventsDir).filter((f) => f.endsWith('.js'));
  let count = 0;

  for (const file of files) {
    const filePath = path.join(eventsDir, file);
    try {
      const { default: event } = await import(`file://${filePath}`);

      if (!event?.name || !event?.execute) {
        logger.warn(`Event at ${filePath} is missing name or execute export`);
        continue;
      }

      if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
      } else {
        client.on(event.name, (...args) => event.execute(...args, client));
      }

      count++;
      logger.debug(`Loaded event: ${event.name}`);
    } catch (err) {
      logger.error(`Failed to load event ${file}: ${err.message}`);
    }
  }

  logger.info(`✅ Loaded ${count} events`);
}
