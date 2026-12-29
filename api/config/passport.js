// ============================================================
// RAVIX — Discord OAuth2 Strategy (Least-Privilege Scopes)
// ============================================================

import { Strategy as DiscordStrategy } from 'passport-discord';
import User from '../../database/models/User.js';
import logger from '../utils/logger.js';

// Strictly least-privilege scopes (no email requested)
export const DISCORD_OAUTH_SCOPES = Object.freeze(['identify', 'guilds']);

export function setupPassport(passport, env = process.env) {
  if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET || !env.DISCORD_CALLBACK_URL) {
    logger.warn('Discord OAuth2 env vars incomplete — strategy not registered');
    return;
  }

  passport.use(
    new DiscordStrategy(
      {
        clientID: env.DISCORD_CLIENT_ID,
        clientSecret: env.DISCORD_CLIENT_SECRET,
        callbackURL: env.DISCORD_CALLBACK_URL,
        scope: [...DISCORD_OAUTH_SCOPES],
      },
      async (accessToken, _refreshToken, profile, done) => {
        try {
          const now = new Date();
          const user = await User.findOneAndUpdate(
            { discordId: profile.id },
            {
              $set: {
                username: profile.username,
                globalName: profile.global_name ?? profile.username,
                discriminator: profile.discriminator || '0',
                avatar: profile.avatar ?? null,
                lastLogin: now,
                lastLoginAt: now,
              },
            },
            { upsert: true, new: true }
          );
          return done(null, user, { accessToken });
        } catch (err) {
          logger.error({ err: err.message }, 'Discord OAuth2 strategy error');
          return done(err, null);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.discordId);
  });

  passport.deserializeUser(async (discordId, done) => {
    try {
      const user = await User.findOne({ discordId }).lean();
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  });
}
