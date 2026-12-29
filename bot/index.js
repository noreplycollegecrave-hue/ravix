// ============================================================
// RAVIX — Bot Entrypoint (Phase 1 Core)
// ============================================================

import 'dotenv/config';
import http from 'http';
import { connectDatabase } from '../database/connect.js';
import { createClient, getBotStatus, loginClient } from './core/client.js';
import { loadCommands } from './core/commandLoader.js';
import { loadEvents } from './core/eventLoader.js';
import { registerShutdownHandlers } from './core/shutdown.js';
import { cooldownManager } from './handlers/cooldownHandler.js';
import { validateEnv } from '../shared/validators/environment.js';
import logger from './utils/logger.js';

function startHealthServer(port, client) {
  const server = http.createServer((req, res) => {
    if (req.url === '/health' && req.method === 'GET') {
      const status = getBotStatus(client);
      const code = status.status === 'healthy' ? 200 : 503;
      res.writeHead(code, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(status));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });

  server.listen(port, () => {
    logger.info({ port }, 'Internal bot health endpoint listening');
  });

  return server;
}

async function main() {
  logger.info('Starting RAVIX Bot Core...');

  // 1. Validate environment variables (never logs secret values)
  const env = validateEnv(process.env);

  // 2. Connect to MongoDB
  await connectDatabase(env.MONGODB_URI);

  // 3. Initialize singleton Discord client with least-privilege intents
  const client = createClient({
    enableGuildMembers: env.ENABLE_GUILD_MEMBERS_INTENT,
    enableGuildMessages: env.ENABLE_GUILD_MESSAGES_INTENT,
    enablePrefixCommands: env.ENABLE_PREFIX_COMMANDS,
    enableMessageContent: env.ENABLE_MESSAGE_CONTENT_INTENT,
  });

  // 4. Start periodic expired cooldown cleanup
  cooldownManager.startAutoCleanup();

  // 5. Load commands & events dynamically
  await loadCommands(client);
  await loadEvents(client);

  // 6. Optional internal health endpoint
  const healthServer = env.HEALTH_PORT ? startHealthServer(env.HEALTH_PORT, client) : null;

  // 7. Register graceful shutdown hooks
  registerShutdownHandlers({ client, healthServer });

  // 8. Connect to Discord gateway (guarded against duplicate login)
  await loginClient(client, env.DISCORD_TOKEN);
}

main().catch((err) => {
  logger.fatal({ err: err.message }, 'Fatal startup error');
  process.exit(1);
});
