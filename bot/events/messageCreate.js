import { getGuildSettings } from '../services/guildService.js';
import { canEarnXp, awardXp, getOrCreatePlayer } from '../services/playerService.js';
import { levelUpEmbed } from '../utils/embeds.js';
import { automodCheck } from '../services/automodService.js';
import { handlePrefixMessage } from '../handlers/prefixHandler.js';
import CustomCommand from '../../database/models/CustomCommand.js';
import logger from '../utils/logger.js';

// In-memory XP cooldown (secondary layer, faster than DB for high traffic)
const xpCooldowns = new Map();
const ccCooldowns = new Map();

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default {
  name: 'messageCreate',
  async execute(message, client) {
    // Ignore bots, webhooks, and DMs
    if (message.author.bot || message.webhookId || !message.guild) return;

    const guildId = message.guild.id;

    try {
      const settings = await getGuildSettings(guildId);

      // Run automod checks
      if (settings.features?.automod && settings.automod?.enabled) {
        const deleted = await automodCheck(message, settings.automod);
        if (deleted) return; // Message was deleted by automod
      }

      // Dynamic per-server prefix commands (e.g. !ping, ?help)
      const prefixResult = await handlePrefixMessage(message, client);
      if (prefixResult.handled) return;

      // Check custom commands
      await checkCustomCommands(message, settings);

      // Award XP if leveling is enabled
      if (settings.features?.leveling && settings.gaming?.xpEnabled) {
        await handleXp(message, settings);
      }

    } catch (err) {
      logger.error(`messageCreate error in guild ${guildId}: ${err.message}`);
    }
  },
};

async function handleXp(message, settings) {
  const { id: userId, username } = message.author;
  const { id: guildId } = message.guild;
  const cooldownMs = settings.gaming?.xpCooldownMs ?? 60_000;

  // Check in-memory cooldown first (fastest)
  const cooldownKey = `${userId}-${guildId}`;
  const lastEarned = xpCooldowns.get(cooldownKey) || 0;
  if (Date.now() - lastEarned < cooldownMs) return;

  // Skip very short messages (anti-spam)
  if (message.content.length < 5) return;

  const { min = 5, max = 15 } = settings.gaming?.xpPerMessage || {};
  const xpAmount = Math.floor(Math.random() * (max - min + 1)) + min;

  xpCooldowns.set(cooldownKey, Date.now());

  const { leveledUp, oldLevel, newLevel, player } = await awardXp(
    userId, guildId, username, xpAmount
  );

  if (leveledUp) {
    // Send level-up notification
    const levelUpChannelId = settings.gaming?.levelUpChannel || settings.levelUpChannel;
    const channel = levelUpChannelId
      ? message.guild.channels.cache.get(levelUpChannelId)
      : message.channel;

    if (channel?.isTextBased()) {
      const embed = levelUpEmbed(message.author, newLevel, player.totalXp);
      await channel.send({ embeds: [embed] }).catch(() => {});
    }

    // Apply level roles if configured
    const levelRoles = settings.gaming?.levelRoles || [];
    const matchingRole = levelRoles.find((lr) => lr.level === newLevel);
    if (matchingRole) {
      const role = message.guild.roles.cache.get(matchingRole.roleId);
      if (role) {
        const member = message.member;
        if (member && !member.roles.cache.has(role.id)) {
          await member.roles.add(role).catch(() => {});
        }
      }
    }
  }

  // Cleanup cooldown map to prevent memory leak
  if (xpCooldowns.size > 10_000) {
    const expiry = Date.now() - cooldownMs;
    for (const [key, time] of xpCooldowns.entries()) {
      if (time < expiry) xpCooldowns.delete(key);
    }
  }
}

async function checkCustomCommands(message, settings) {
  const content = message.content.trim().toLowerCase();
  if (!content) return;

  const command = await CustomCommand.findOne({
    guildId: message.guild.id,
    trigger: { $regex: new RegExp(`^${escapeRegex(content)}$`, 'i') },
    enabled: true,
  }).lean();

  if (!command) return;

  // Check cooldown for custom command
  const cooldownKey = `cc_${command._id}_${message.author.id}`;
  const lastUsed = ccCooldowns.get(cooldownKey) || 0;
  if (command.cooldownSeconds > 0 && Date.now() - lastUsed < command.cooldownSeconds * 1000) return;

  // Check required role
  if (command.requiredRole) {
    if (!message.member?.roles.cache.has(command.requiredRole)) return;
  }

  // Check allowed channels
  if (command.allowedChannels?.length > 0) {
    if (!command.allowedChannels.includes(message.channel.id)) return;
  }

  ccCooldowns.set(cooldownKey, Date.now());

  if (command.type === 'embed') {
    const { EmbedBuilder } = await import('discord.js');
    const embed = new EmbedBuilder()
      .setColor(command.embedColor || '#8B5CF6')
      .setDescription(command.response);
    await message.channel.send({ embeds: [embed] });
  } else {
    await message.channel.send(command.response);
  }

  // Increment use count
  await CustomCommand.updateOne({ _id: command._id }, { $inc: { useCount: 1 } });
}
