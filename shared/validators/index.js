// ============================================================
// RAVIX - Shared Validators (Joi schemas)
// ============================================================

import Joi from 'joi';

export const guildSettingsSchema = Joi.object({
  prefix: Joi.string().max(5).optional(),
  language: Joi.string().valid('en').default('en'),
  timezone: Joi.string().optional(),
  logChannel: Joi.string().pattern(/^\d+$/).optional().allow(null),
  welcomeChannel: Joi.string().pattern(/^\d+$/).optional().allow(null),
  goodbyeChannel: Joi.string().pattern(/^\d+$/).optional().allow(null),
  welcomeMessage: Joi.string().max(2000).optional(),
  goodbyeMessage: Joi.string().max(2000).optional(),
  autoRoles: Joi.array().items(Joi.string().pattern(/^\d+$/)).max(10).optional(),
  features: Joi.object({
    gaming: Joi.boolean().optional(),
    economy: Joi.boolean().optional(),
    moderation: Joi.boolean().optional(),
    automod: Joi.boolean().optional(),
    tickets: Joi.boolean().optional(),
    giveaways: Joi.boolean().optional(),
    leveling: Joi.boolean().optional(),
  }).optional(),
});

export const gamingSettingsSchema = Joi.object({
  xpEnabled: Joi.boolean().optional(),
  xpCooldownMs: Joi.number().min(0).max(3_600_000).optional(),
  xpPerMessage: Joi.object({
    min: Joi.number().min(1).max(100).optional(),
    max: Joi.number().min(1).max(100).optional(),
  }).optional(),
  coinRewards: Joi.object({
    win: Joi.number().min(0).max(10000).optional(),
    loss: Joi.number().min(0).max(10000).optional(),
    draw: Joi.number().min(0).max(10000).optional(),
  }).optional(),
  levelUpChannel: Joi.string().pattern(/^\d+$/).optional().allow(null),
  levelRoles: Joi.array().items(
    Joi.object({
      level: Joi.number().min(1).max(1000).required(),
      roleId: Joi.string().pattern(/^\d+$/).required(),
    })
  ).max(50).optional(),
});

export const economySettingsSchema = Joi.object({
  enabled: Joi.boolean().optional(),
  currencyName: Joi.string().min(1).max(32).optional(),
  currencySymbol: Joi.string().min(1).max(5).optional(),
  startingBalance: Joi.number().min(0).max(100_000).optional(),
  dailyMin: Joi.number().min(1).max(100_000).optional(),
  dailyMax: Joi.number().min(1).max(100_000).optional(),
  weeklyMin: Joi.number().min(1).max(1_000_000).optional(),
  weeklyMax: Joi.number().min(1).max(1_000_000).optional(),
  workMin: Joi.number().min(1).max(100_000).optional(),
  workMax: Joi.number().min(1).max(100_000).optional(),
});

export const moderationSettingsSchema = Joi.object({
  enabled: Joi.boolean().optional(),
  logChannel: Joi.string().pattern(/^\d+$/).optional().allow(null),
  warnThresholdTimeout: Joi.number().min(1).max(20).optional(),
  warnThresholdBan: Joi.number().min(1).max(20).optional(),
  defaultTimeoutDuration: Joi.number().min(60_000).max(2_419_200_000).optional(),
  warnExpiryDays: Joi.number().min(0).max(365).optional(),
});

export const automodSettingsSchema = Joi.object({
  enabled: Joi.boolean().optional(),
  antiSpam: Joi.object({
    enabled: Joi.boolean().optional(),
    maxMessages: Joi.number().min(2).max(20).optional(),
    windowMs: Joi.number().min(1000).max(60_000).optional(),
    action: Joi.string().valid('delete', 'warn', 'timeout', 'kick', 'ban').optional(),
  }).optional(),
  antiLinks: Joi.object({
    enabled: Joi.boolean().optional(),
    allowedDomains: Joi.array().items(Joi.string()).max(50).optional(),
  }).optional(),
  antiInvites: Joi.object({
    enabled: Joi.boolean().optional(),
  }).optional(),
  capsFilter: Joi.object({
    enabled: Joi.boolean().optional(),
    threshold: Joi.number().min(50).max(100).optional(),
    minLength: Joi.number().min(5).max(50).optional(),
  }).optional(),
  mentionSpam: Joi.object({
    enabled: Joi.boolean().optional(),
    maxMentions: Joi.number().min(1).max(20).optional(),
  }).optional(),
  bannedWords: Joi.array().items(Joi.string().max(100)).max(200).optional(),
  exemptRoles: Joi.array().items(Joi.string().pattern(/^\d+$/)).max(20).optional(),
  exemptChannels: Joi.array().items(Joi.string().pattern(/^\d+$/)).max(20).optional(),
});

export const giveawayCreateSchema = Joi.object({
  prize: Joi.string().min(1).max(256).required(),
  winners: Joi.number().min(1).max(20).required(),
  durationMs: Joi.number()
    .min(60_000)
    .max(30 * 24 * 60 * 60 * 1000)
    .required(),
  channelId: Joi.string().pattern(/^\d+$/).required(),
  description: Joi.string().max(1000).optional().allow(''),
  requiredRole: Joi.string().pattern(/^\d+$/).optional().allow(null),
});

export const ticketCategorySchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(500).optional().allow(''),
  emoji: Joi.string().max(10).optional(),
  supportRoles: Joi.array().items(Joi.string().pattern(/^\d+$/)).max(10).optional(),
  categoryChannelId: Joi.string().pattern(/^\d+$/).optional().allow(null),
});

export function validate(schema, data) {
  const { error, value } = schema.validate(data, { abortEarly: false, stripUnknown: true });
  if (error) {
    const details = error.details.map((d) => d.message).join(', ');
    throw new Error(`Validation failed: ${details}`);
  }
  return value;
}
