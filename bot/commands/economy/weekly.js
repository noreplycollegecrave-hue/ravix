import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { claimWeekly } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import { formatDuration } from '../../utils/embeds.js';

export default {
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('weekly')
    .setDescription('Claim your weekly coin reward!'),

  async execute(interaction) {
    await interaction.deferReply();
    const { user, guild } = interaction;
    const settings = await getGuildSettings(guild.id);
    const { currencyName = 'Coins', currencySymbol = '🪙' } = settings.economy || {};

    try {
      const { amount, balance } = await claimWeekly(user.id, guild.id, user.username);

      const embed = new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle(`${currencySymbol} Weekly Reward!`)
        .setDescription(`You received **${amount.toLocaleString()} ${currencyName}**! 💎 See you next week!`)
        .addFields(
          { name: `${currencySymbol} Reward`, value: `+${amount.toLocaleString()}`, inline: true },
          { name: '💼 New Balance', value: balance.toLocaleString(), inline: true },
          { name: '⏰ Next Claim', value: 'In 7 days', inline: true }
        )
        .setFooter({ text: 'RAVIX Weekly Rewards' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      if (err.message.startsWith('COOLDOWN:')) {
        const remaining = parseInt(err.message.split(':')[1]);
        const embed = new EmbedBuilder()
          .setColor(COLORS.WARNING)
          .setTitle('⏰ Already Claimed!')
          .setDescription(`Come back in **${formatDuration(remaining)}** for your weekly reward!`)
          .setFooter({ text: 'RAVIX Weekly Rewards' })
          .setTimestamp();
        await interaction.editReply({ embeds: [embed] });
      } else {
        throw err;
      }
    }
  },
};
