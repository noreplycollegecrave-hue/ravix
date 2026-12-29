import { describe, it, expect } from 'vitest';
import { validateEnv } from '../../shared/validators/environment.js';

describe('Environment Validation (Zod)', () => {
  it('accepts valid bot environment variables', () => {
    const env = validateEnv({
      DISCORD_TOKEN: 'a_fake_but_long_enough_token_string_123',
      DISCORD_CLIENT_ID: '123456789012345678',
      MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/ravix',
      NODE_ENV: 'test',
    });

    expect(env.DISCORD_CLIENT_ID).toBe('123456789012345678');
    expect(env.ENABLE_GUILD_MEMBERS_INTENT).toBe(false);
    expect(env.ENABLE_GUILD_MESSAGES_INTENT).toBe(false);
  });

  it('rejects missing or invalid env vars without exposing secret values', () => {
    const badSecret = 'mongodb-not-valid-secret-value-xyz';
    expect(() =>
      validateEnv({
        DISCORD_TOKEN: 'short',
        DISCORD_CLIENT_ID: 'not-a-snowflake',
        MONGODB_URI: badSecret,
      })
    ).toThrow(/Invalid environment configuration/);

    try {
      validateEnv({
        DISCORD_TOKEN: 'short',
        DISCORD_CLIENT_ID: 'not-a-snowflake',
        MONGODB_URI: badSecret,
      });
    } catch (err) {
      expect(err.message).not.toContain(badSecret);
    }
  });
});
