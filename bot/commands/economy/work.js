import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { claimWork } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import { formatDuration } from '../../utils/embeds.js';

const WORK_RESPONSES = [
  'You worked as a **software engineer** and debugged some gnarly code!',
  'You delivered pizza 🍕 across the whole city!',
  'You worked as a **streamer** and your viewers donated!',
  'You helped organize a **gaming tournament**!',
  'You worked as a **graphic designer** on a cool project!',
  'You mined some **crypto** (the legal kind 😅)',
  'You worked the night shift at a **convenience store**!',
  'You sold some **digital art** online!',
  'You completed a **freelance project** ahead of deadline!',
  'You worked as a **DJ** at a local club!',
];

export default {
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('work')
    .setDescription('Work to earn some coins!'),

  async execute(interaction) {
    await interaction.deferReply();
    const { user, guild } = interaction;
    const settings = await getGuildSettings(guild.id);
    const { currencyName = 'Coins', currencySymbol = '🪙', workCooldownHours = 4 } = settings.economy || {};

    try {
      const { amount, balance } = await claimWork(user.id, guild.id, user.username);
      const response = WORK_RESPONSES[Math.floor(Math.random() * WORK_RESPONSES.length)];

      const embed = new EmbedBuilder()
        .setColor(COLORS.CYAN)
        .setTitle('💼 Work Complete!')
        .setDescription(response)
        .addFields(
          { name: `${currencySymbol} Earned`, value: `+${amount.toLocaleString()} ${currencyName}`, inline: true },
          { name: '💼 New Balance', value: balance.toLocaleString(), inline: true },
          { name: '⏰ Next Work', value: `In ${workCooldownHours} hours`, inline: true }
        )
        .setFooter({ text: 'RAVIX Economy' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      if (err.message.startsWith('COOLDOWN:')) {
        const remaining = parseInt(err.message.split(':')[1]);
        const embed = new EmbedBuilder()
          .setColor(COLORS.WARNING)
          .setTitle('😴 Still Tired...')
          .setDescription(`You need to rest before working again!\n\n**Back to work in:** ${formatDuration(remaining)}`)
          .setFooter({ text: 'RAVIX Economy' })
          .setTimestamp();
        await interaction.editReply({ embeds: [embed] });
      } else {
        throw err;
      }
    }
  },
};
