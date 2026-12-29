// ============================================================
// RAVIX — Environment Variable Validation (Zod)
// ============================================================

import { z } from 'zod';

const snowflakeSchema = z
  .string()
  .regex(/^\d{17,20}$/, 'Must be a valid Discord snowflake ID (17-20 digits)');

export const botEnvSchema = z.object({
  DISCORD_TOKEN: z.string().min(20, 'DISCORD_TOKEN is required'),
  DISCORD_CLIENT_ID: snowflakeSchema,
  DISCORD_GUILD_ID: snowflakeSchema.optional().or(z.literal('')),
  MONGODB_URI: z
    .string()
    .min(1, 'MONGODB_URI is required')
    .refine(
      (v) => v.startsWith('mongodb://') || v.startsWith('mongodb+srv://'),
      'MONGODB_URI must start with mongodb:// or mongodb+srv://'
    ),
  BOT_OWNER_ID: snowflakeSchema.optional().or(z.literal('')),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .optional(),
  HEALTH_PORT: z.coerce.number().int().min(0).max(65535).optional(),
  ENABLE_GUILD_MEMBERS_INTENT: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  ENABLE_GUILD_MESSAGES_INTENT: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  ENABLE_PREFIX_COMMANDS: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  ENABLE_MESSAGE_CONTENT_INTENT: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

export const deployEnvSchema = z.object({
  DISCORD_TOKEN: z.string().min(20, 'DISCORD_TOKEN is required'),
  DISCORD_CLIENT_ID: snowflakeSchema,
  DISCORD_GUILD_ID: snowflakeSchema.optional().or(z.literal('')),
});

/**
 * Validates bot environment variables using Zod without ever logging secret values.
 * @param {Record<string, string | undefined>} env
 * @param {z.ZodObject<any>} [schema=botEnvSchema]
 */
export function validateEnv(env = process.env, schema = botEnvSchema) {
  const result = schema.safeParse(env);

  if (!result.success) {
    const issues = result.error.issues.map(
      (issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`
    );
    const err = new Error(`Invalid environment configuration: ${issues.join('; ')}`);
    err.issues = issues;
    throw err;
  }

  return result.data;
}

/**
 * Checks whether a given user ID matches the configured bot owner ID.
 */
export function isConfiguredOwner(userId, env = process.env) {
  if (!userId || !env.BOT_OWNER_ID) return false;
  return String(userId) === String(env.BOT_OWNER_ID).trim();
}
