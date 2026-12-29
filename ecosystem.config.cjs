module.exports = {
  apps: [
    {
      name: 'ravix-bot',
      script: './bot/index.js',
      interpreter: 'node',
      interpreter_args: '--experimental-vm-modules',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
      },
      log_file: './logs/bot.log',
      error_file: './logs/bot-error.log',
      time: true,
    },
    {
      name: 'ravix-api',
      script: './api/server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      log_file: './logs/api.log',
      error_file: './logs/api-error.log',
      time: true,
    },
  ],
};
