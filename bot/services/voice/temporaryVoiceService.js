// ============================================================
// RAVIX — Temporary Voice Channel Service
// ============================================================

import { ChannelType, PermissionsBitField } from 'discord.js';
import TemporaryVoiceChannel from '../../../database/models/TemporaryVoiceChannel.js';
import logger from '../../utils/logger.js';

export async function createTemporaryVoiceChannel({ guild, member, categoryId = null }) {
  const name = `🔊 ${member.user.username}'s Room`.slice(0, 95);

  const channel = await guild.channels.create({
    name,
    type: ChannelType.GuildVoice,
    parent: categoryId || null,
    permissionOverwrites: [
      {
        id: member.id,
        allow: [
          PermissionsBitField.Flags.ManageChannels,
          PermissionsBitField.Flags.MoveMembers,
          PermissionsBitField.Flags.Connect,
          PermissionsBitField.Flags.Speak,
        ],
      },
    ],
  });

  const record = await TemporaryVoiceChannel.create({
    guildId: guild.id,
    channelId: channel.id,
    ownerId: member.id,
    name,
    userLimit: 0,
    locked: false,
  });

  await member.voice?.setChannel(channel).catch((err) => {
    logger.debug({ err: err.message }, 'Could not move member to temporary voice room');
  });

  return { channel, record };
}

export async function cleanupIfEmpty(guild, channelId) {
  const record = await TemporaryVoiceChannel.findOne({ guildId: guild.id, channelId });
  if (!record) return false;

  const channel = guild.channels.cache.get(channelId);
  if (!channel) {
    await TemporaryVoiceChannel.deleteOne({ _id: record._id });
    return true;
  }

  if (channel.members?.size === 0) {
    await channel.delete('Empty temporary voice channel cleanup').catch(() => {});
    await TemporaryVoiceChannel.deleteOne({ _id: record._id });
    return true;
  }

  return false;
}

export async function listTempVoiceChannels(guildId) {
  return TemporaryVoiceChannel.find({ guildId }).sort({ createdAt: -1 }).lean();
}
