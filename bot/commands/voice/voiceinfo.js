import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { listTempVoiceChannels } from '../../services/voice/temporaryVoiceService.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('voiceinfo')
    .setDescription('View active temporary voice channels in this server'),

  async execute(interaction) {
    await safeDefer(interaction, { ephemeral: true });
    const rooms = await listTempVoiceChannels(interaction.guild.id);

    const description =
      rooms.length > 0
        ? rooms.map((r) => `• <#${r.channelId}> — Owner: <@${r.ownerId}>`).join('\n')
        : 'No active temporary voice channels right now.';

    await safeReply(interaction, {
      embeds: [baseEmbed(COLORS.CYAN).setTitle('🔊 Temporary Voice Channels').setDescription(description)],
    });
  },
};
