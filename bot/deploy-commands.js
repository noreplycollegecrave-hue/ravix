import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { readdirSync, statSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function deployCommands() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.DISCORD_CLIENT_ID;
  const guildId = process.env.DEPLOY_GUILD_ID; // Optional: for guild-specific testing

  if (!token || !clientId) {
    console.error('❌ Missing DISCORD_TOKEN or DISCORD_CLIENT_ID');
    process.exit(1);
  }

  const commands = [];
  const commandsDir = path.join(__dirname, 'commands');
  const categories = readdirSync(commandsDir);

  for (const category of categories) {
    const categoryPath = path.join(commandsDir, category);
    if (!statSync(categoryPath).isDirectory()) continue;

    const files = readdirSync(categoryPath).filter((f) => f.endsWith('.js'));
    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      try {
        const { default: command } = await import(`file://${filePath}`);
        if (command?.data) {
          commands.push(command.data.toJSON());
          console.log(`✅ Loaded: ${command.data.name}`);
        }
      } catch (err) {
        console.error(`❌ Failed to load ${file}: ${err.message}`);
      }
    }
  }

  const rest = new REST().setToken(token);

  try {
    console.log(`\n🚀 Deploying ${commands.length} commands...`);

    if (guildId) {
      // Guild deploy (instant, for testing)
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
      console.log(`✅ Deployed to guild ${guildId}`);
    } else {
      // Global deploy (up to 1 hour to propagate)
      await rest.put(Routes.applicationCommands(clientId), { body: commands });
      console.log('✅ Deployed globally (may take up to 1 hour to appear)');
    }
  } catch (err) {
    console.error('❌ Deploy failed:', err);
    process.exit(1);
  }
}

deployCommands();
