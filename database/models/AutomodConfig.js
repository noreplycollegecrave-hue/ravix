import mongoose from 'mongoose';

const automodConfigSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    enabled: { type: Boolean, default: false },
    antiSpam: {
      enabled: { type: Boolean, default: true },
      maxMessages: { type: Number, default: 5, min: 2, max: 20 },
      windowMs: { type: Number, default: 5000, min: 1000, max: 60_000 },
      maxDuplicates: { type: Number, default: 3, min: 2, max: 10 },
      maxEmojis: { type: Number, default: 12, min: 3, max: 50 },
      action: {
        type: String,
        default: 'delete',
        enum: ['delete', 'warn', 'timeout', 'escalate'],
      },
    },
    linkFilter: {
      enabled: { type: Boolean, default: false },
      blockInvites: { type: Boolean, default: true },
      blockedDomains: [{ type: String }],
      allowedDomains: [{ type: String }],
      action: { type: String, default: 'delete', enum: ['delete', 'warn', 'timeout', 'escalate'] },
    },
    wordFilter: {
      enabled: { type: Boolean, default: false },
      words: [{ type: String }],
      action: { type: String, default: 'delete', enum: ['delete', 'warn', 'timeout', 'escalate'] },
    },
    capsFilter: {
      enabled: { type: Boolean, default: false },
      minLength: { type: Number, default: 10, min: 5, max: 100 },
      thresholdPercent: { type: Number, default: 75, min: 50, max: 100 },
      action: { type: String, default: 'delete', enum: ['delete', 'warn', 'timeout', 'escalate'] },
    },
    mentionFilter: {
      enabled: { type: Boolean, default: true },
      maxUserMentions: { type: Number, default: 5, min: 1, max: 25 },
      maxRoleMentions: { type: Number, default: 3, min: 1, max: 15 },
      blockEveryone: { type: Boolean, default: false },
      action: { type: String, default: 'delete', enum: ['delete', 'warn', 'timeout', 'escalate'] },
    },
    antiRaid: {
      enabled: { type: Boolean, default: false },
      joinThreshold: { type: Number, default: 8, min: 3, max: 50 },
      windowMs: { type: Number, default: 10_000, min: 3000, max: 60_000 },
      minAccountAgeHours: { type: Number, default: 24, min: 0, max: 720 },
      autoLockdown: { type: Boolean, default: false },
      lockdownDurationMs: { type: Number, default: 15 * 60_000 },
    },
    escalation: {
      timeoutAt: { type: Number, default: 3 },
      longTimeoutAt: { type: Number, default: 5 },
      reviewAt: { type: Number, default: 7 },
    },
    exemptRoles: [{ type: String }],
    exemptChannels: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.AutomodConfig ||
  mongoose.model('AutomodConfig', automodConfigSchema);
