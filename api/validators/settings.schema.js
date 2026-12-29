// ============================================================
// RAVIX — API Request Validators (Zod)
// ============================================================

import { z } from 'zod';

export const guildIdParamSchema = z.object({
  guildId: z.string().regex(/^\d{17,20}$/, 'Invalid Discord guild ID'),
});

export const settingsPatchSchema = z
  .object({
    prefix: z
      .string()
      .min(1)
      .max(5)
      .refine((v) => !/\s/.test(v) && !v.startsWith('/'), 'Invalid prefix')
      .optional(),
    language: z.enum(['en']).optional(),
    timezone: z.string().min(1).max(64).optional(),
    welcomeEnabled: z.boolean().optional(),
    goodbyeEnabled: z.boolean().optional(),
    loggingEnabled: z.boolean().optional(),
    gamingEnabled: z.boolean().optional(),
    economyEnabled: z.boolean().optional(),
    moderationEnabled: z.boolean().optional(),
    welcomeChannel: z.string().regex(/^\d{17,20}$/).nullable().optional(),
    goodbyeChannel: z.string().regex(/^\d{17,20}$/).nullable().optional(),
    logChannel: z.string().regex(/^\d{17,20}$/).nullable().optional(),
    welcomeMessage: z.string().max(1500).optional(),
    goodbyeMessage: z.string().max(1500).optional(),
    autoRoles: z.array(z.string().regex(/^\d{17,20}$/)).max(10).optional(),
  })
  .strict();

export const automodPatchSchema = z
  .object({
    enabled: z.boolean().optional(),
    antiSpam: z
      .object({
        enabled: z.boolean().optional(),
        maxMessages: z.number().int().min(2).max(20).optional(),
        windowMs: z.number().int().min(1000).max(60_000).optional(),
        maxDuplicates: z.number().int().min(2).max(10).optional(),
        maxEmojis: z.number().int().min(3).max(50).optional(),
        action: z.enum(['delete', 'warn', 'timeout', 'escalate']).optional(),
      })
      .strict()
      .optional(),
    linkFilter: z
      .object({
        enabled: z.boolean().optional(),
        blockInvites: z.boolean().optional(),
        blockedDomains: z.array(z.string().max(100)).max(50).optional(),
        allowedDomains: z.array(z.string().max(100)).max(50).optional(),
        action: z.enum(['delete', 'warn', 'timeout', 'escalate']).optional(),
      })
      .strict()
      .optional(),
    wordFilter: z
      .object({
        enabled: z.boolean().optional(),
        words: z.array(z.string().max(100)).max(200).optional(),
        action: z.enum(['delete', 'warn', 'timeout', 'escalate']).optional(),
      })
      .strict()
      .optional(),
    capsFilter: z
      .object({
        enabled: z.boolean().optional(),
        minLength: z.number().int().min(5).max(100).optional(),
        thresholdPercent: z.number().int().min(50).max(100).optional(),
        action: z.enum(['delete', 'warn', 'timeout', 'escalate']).optional(),
      })
      .strict()
      .optional(),
    mentionFilter: z
      .object({
        enabled: z.boolean().optional(),
        maxUserMentions: z.number().int().min(1).max(25).optional(),
        maxRoleMentions: z.number().int().min(1).max(15).optional(),
        blockEveryone: z.boolean().optional(),
        action: z.enum(['delete', 'warn', 'timeout', 'escalate']).optional(),
      })
      .strict()
      .optional(),
    exemptRoles: z.array(z.string().regex(/^\d{17,20}$/)).max(20).optional(),
    exemptChannels: z.array(z.string().regex(/^\d{17,20}$/)).max(20).optional(),
  })
  .strict();

export const economyPatchSchema = z
  .object({
    enabled: z.boolean().optional(),
    currencyName: z.string().min(1).max(32).optional(),
    currencySymbol: z.string().min(1).max(5).optional(),
    startingBalance: z.number().int().min(0).max(100_000).optional(),
    dailyMin: z.number().int().min(1).max(100_000).optional(),
    dailyMax: z.number().int().min(1).max(100_000).optional(),
    weeklyMin: z.number().int().min(1).max(1_000_000).optional(),
    weeklyMax: z.number().int().min(1).max(1_000_000).optional(),
    workMin: z.number().int().min(1).max(100_000).optional(),
    workMax: z.number().int().min(1).max(100_000).optional(),
  })
  .strict();

export const createPollSchema = z.object({
  channelId: z.string().regex(/^\d{17,20}$/),
  question: z.string().min(3).max(500),
  options: z.array(z.string().min(1).max(100)).min(2).max(4),
  multiVote: z.boolean().optional().default(false),
});

export const createEventSchema = z.object({
  channelId: z.string().regex(/^\d{17,20}$/),
  title: z.string().min(2).max(150),
  description: z.string().max(1500).optional().default(''),
  scheduledAt: z.string().datetime(),
  timezone: z.string().max(64).optional().default('UTC'),
});

export const suggestionPatchSchema = z.object({
  status: z.enum(['approved', 'denied', 'implemented']),
  reviewNote: z.string().max(1000).optional(),
});
