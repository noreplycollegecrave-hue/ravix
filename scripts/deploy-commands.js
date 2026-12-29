// ============================================================
// RAVIX — Slash Command Deployment Script
// ============================================================
// Usage:
//   Guild (dev):  DISCORD_GUILD_ID=... npm run deploy:commands
//   Global (prod): npm run deploy:commands -- --global

import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { DEFAULT_COMMANDS_DIR, discoverJsFiles, validateCommandModule } from '../bot/core/commandLoader.js';
import { deployEnvSchema, validateEnv } from '../shared/validators/environment.js';
import logger from '../bot/utils/logger.js';
import { pathToFileURL } from 'url';

async function collectCommands(commandsDir = DEFAULT_COMMANDS_DIR) {
  const files = discoverJsFiles(commandsDir);
  const seenNames = new Map();
  const commands = [];

  for (const filePath of files) {
    const mod = await import(pathToFileURL(filePath).href);
    const command = mod.default;
    const validation = validateCommandModule(command, filePath);

    if (!validation.valid) {
      throw new Error(`Invalid command at ${filePath}: ${validation.errors.join('; ')}`);
    }

    if (seenNames.has(validation.name)) {
      throw new Error(
        `Duplicate command name "${validation.name}" found in ${filePath} and ${seenNames.get(validation.name)}`
      );
    }

    seenNames.set(validation.name, filePath);
    commands.push(command.data.toJSON());
  }

  return commands;
}

async function deploy() {
  const env = validateEnv(process.env, deployEnvSchema);
  const forceGlobal = process.argv.includes('--global');
  const guildId = forceGlobal ? null : env.DISCORD_GUILD_ID || process.env.DEPLOY_GUILD_ID || null;

  const commands = await collectCommands();
  logger.info({ count: commands.length, mode: guildId ? 'guild' : 'global' }, 'Deploying slash commands');

  const rest = new REST({ version: '10' }).setToken(env.DISCORD_TOKEN);

  try {
    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, guildId), {
        body: commands,
      });
      logger.info({ guildId, count: commands.length }, 'Guild slash commands deployed successfully');
    } else {
      await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), {
        body: commands,
      });
      logger.info(
        { count: commands.length },
        'Global slash commands deployed successfully (may take up to 1 hour to propagate)'
      );
    }
  } catch (err) {
    logger.error(
      { code: err.code, status: err.status, err: err.message },
      'Failed to deploy slash commands to Discord API'
    );
    process.exit(1);
  }
}

deploy().catch((err) => {
  logger.error({ err: err.message }, 'Command deployment aborted');
  process.exit(1);
});
