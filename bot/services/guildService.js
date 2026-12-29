import Guild from '../../database/models/Guild.js';
import GuildSettings from '../../database/models/GuildSettings.js';
import logger from '../utils/logger.js';

/**
 * Ensures a Guild and GuildSettings document exist for the given guild.
 * Uses safe upsert operations so existing settings are never overwritten.
 */
export async function ensureGuild(guildData) {
  const { id, name, icon, ownerId, memberCount } = guildData;
  const now = new Date();

  const guild = await Guild.findOneAndUpdate(
    { guildId: id },
    {
      $set: {
        guildName: name,
        name,
        icon: icon || null,
        ownerId,
        memberCount: memberCount || 0,
        isActive: true,
        lastSeenAt: now,
      },
      $setOnInsert: {
        joinedAt: now,
        botJoinedAt: now,
      },
    },
    { upsert: true, new: true }
  );

  const settings = await GuildSettings.findOneAndUpdate(
    { guildId: id },
    { $setOnInsert: { guildId: id } },
    { upsert: true, new: true }
  );

  return { guild, settings };
}

/**
 * Returns settings for a guild. Creates defaults if missing.
 */
export async function getGuildSettings(guildId) {
  let settings = await GuildSettings.findOne({ guildId });
  if (!settings) {
    settings = await GuildSettings.findOneAndUpdate(
      { guildId },
      { $setOnInsert: { guildId } },
      { upsert: true, new: true }
    );
    logger.debug({ guildId }, 'Created default settings for guild');
  }
  return settings;
}

/**
 * Updates partial settings for a guild.
 */
export async function updateGuildSettings(guildId, updates) {
  return GuildSettings.findOneAndUpdate(
    { guildId },
    { $set: updates },
    { new: true, upsert: true }
  );
}

/**
 * Marks a guild as inactive when the bot leaves.
 * Preserves all stored guild data according to retention policy.
 */
export async function deactivateGuild(guildId) {
  return Guild.findOneAndUpdate(
    { guildId },
    { $set: { isActive: false, lastSeenAt: new Date() } },
    { new: true }
  );
}

/**
 * Increments a guild-level stat counter.
 */
export async function incrementStat(guildId, statKey, amount = 1) {
  return Guild.findOneAndUpdate(
    { guildId },
    { $inc: { [`stats.${statKey}`]: amount } }
  );
}
