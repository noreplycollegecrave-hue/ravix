import mongoose from 'mongoose';

const guildSettingsSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true, index: true },

    // Phase 1 Core configuration
    prefix: { type: String, default: '!', maxlength: 5 },
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' },
    welcomeEnabled: { type: Boolean, default: false },
    loggingEnabled: { type: Boolean, default: false },
    gamingEnabled: { type: Boolean, default: true },
    economyEnabled: { type: Boolean, default: true },
    moderationEnabled: { type: Boolean, default: true },

    // Channels
    logChannel: { type: String, default: null },
    welcomeChannel: { type: String, default: null },
    goodbyeChannel: { type: String, default: null },
    modLogChannel: { type: String, default: null },
    levelUpChannel: { type: String, default: null },
    ticketLogChannel: { type: String, default: null },

    // Welcome / Goodbye
    welcomeMessage: {
      type: String,
      default: 'Welcome to **{server}**, {user}! 🎮 You are member #{count}.',
    },
    goodbyeMessage: {
      type: String,
      default: '{user} has left the server. We now have {count} members.',
    },
    goodbyeEnabled: { type: Boolean, default: false },
    welcomeEmbed: { type: Boolean, default: true },

    // Auto roles
    autoRoles: [{ type: String }],

    // Feature toggles
    features: {
      gaming: { type: Boolean, default: true },
      economy: { type: Boolean, default: true },
      moderation: { type: Boolean, default: true },
      automod: { type: Boolean, default: false },
      tickets: { type: Boolean, default: true },
      giveaways: { type: Boolean, default: true },
      leveling: { type: Boolean, default: true },
      voiceTracking: { type: Boolean, default: false },
    },

    // Gaming settings
    gaming: {
      xpEnabled: { type: Boolean, default: true },
      xpCooldownMs: { type: Number, default: 60_000 },
      xpPerMessage: {
        min: { type: Number, default: 5 },
        max: { type: Number, default: 15 },
      },
      coinRewards: {
        win: { type: Number, default: 25 },
        loss: { type: Number, default: 0 },
        draw: { type: Number, default: 10 },
      },
      levelRoles: [
        {
          level: { type: Number, required: true },
          roleId: { type: String, required: true },
        },
      ],
    },

    // Economy settings
    economy: {
      enabled: { type: Boolean, default: true },
      currencyName: { type: String, default: 'Coins' },
      currencySymbol: { type: String, default: '🪙' },
      startingBalance: { type: Number, default: 100 },
      dailyMin: { type: Number, default: 100 },
      dailyMax: { type: Number, default: 300 },
      weeklyMin: { type: Number, default: 500 },
      weeklyMax: { type: Number, default: 1500 },
      workMin: { type: Number, default: 50 },
      workMax: { type: Number, default: 200 },
      workCooldownHours: { type: Number, default: 4 },
    },

    // Moderation settings
    moderation: {
      enabled: { type: Boolean, default: true },
      warnThresholdTimeout: { type: Number, default: 3 },
      warnThresholdBan: { type: Number, default: 5 },
      defaultTimeoutDuration: { type: Number, default: 600_000 },
      warnExpiryDays: { type: Number, default: 30 },
    },

    // Automod settings
    automod: {
      enabled: { type: Boolean, default: false },
      antiSpam: {
        enabled: { type: Boolean, default: true },
        maxMessages: { type: Number, default: 5 },
        windowMs: { type: Number, default: 5000 },
        action: { type: String, default: 'delete', enum: ['delete', 'warn', 'timeout', 'kick', 'ban'] },
      },
      antiLinks: {
        enabled: { type: Boolean, default: false },
        allowedDomains: [{ type: String }],
      },
      antiInvites: {
        enabled: { type: Boolean, default: false },
      },
      capsFilter: {
        enabled: { type: Boolean, default: false },
        threshold: { type: Number, default: 70 },
        minLength: { type: Number, default: 10 },
      },
      mentionSpam: {
        enabled: { type: Boolean, default: true },
        maxMentions: { type: Number, default: 5 },
      },
      bannedWords: [{ type: String }],
      exemptRoles: [{ type: String }],
      exemptChannels: [{ type: String }],
    },

    // Ticket settings
    tickets: {
      enabled: { type: Boolean, default: false },
      categories: [
        {
          id: { type: String, required: true },
          name: { type: String, required: true },
          description: { type: String, default: '' },
          emoji: { type: String, default: '🎫' },
          supportRoles: [{ type: String }],
          categoryChannelId: { type: String, default: null },
        },
      ],
      transcriptChannel: { type: String, default: null },
      maxOpenPerUser: { type: Number, default: 1 },
    },

    // Join-to-create voice
    joinToCreate: {
      enabled: { type: Boolean, default: false },
      channelId: { type: String, default: null },
      categoryId: { type: String, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.models.GuildSettings || mongoose.model('GuildSettings', guildSettingsSchema);
