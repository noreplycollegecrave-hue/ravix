import { Strategy as DiscordStrategy } from 'passport-discord';
import User from '../../database/models/User.js';
import logger from '../../bot/utils/logger.js';

const DISCORD_SCOPES = ['identify', 'email', 'guilds'];

export function setupPassport(passport) {
  passport.use(new DiscordStrategy(
    {
      clientID: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
      callbackURL: process.env.DISCORD_CALLBACK_URL,
      scope: DISCORD_SCOPES,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const user = await User.findOneAndUpdate(
          { discordId: profile.id },
          {
            $set: {
              username: profile.username,
              discriminator: profile.discriminator || '0',
              avatar: profile.avatar,
              email: profile.email || null,
              lastLogin: new Date(),
            },
          },
          { upsert: true, new: true }
        );
        return done(null, user);
      } catch (err) {
        logger.error('Passport Discord strategy error:', err);
        return done(err, null);
      }
    }
  ));

  passport.serializeUser((user, done) => {
    done(null, user.discordId);
  });

  passport.deserializeUser(async (discordId, done) => {
    try {
      const user = await User.findOne({ discordId });
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  });
}
