import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { claimDaily } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import { formatDuration } from '../../utils/embeds.js';

export default {
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('daily')
    .setDescription('Claim your daily coin reward!'),

  async execute(interaction) {
    await interaction.deferReply();
    const { user, guild } = interaction;
    const settings = await getGuildSettings(guild.id);
    const { currencyName = 'Coins', currencySymbol = '🪙' } = settings.economy || {};

    try {
      const { amount, balance } = await claimDaily(user.id, guild.id, user.username);

      const embed = new EmbedBuilder()
        .setColor(COLORS.SUCCESS)
        .setTitle(`${currencySymbol} Daily Reward Claimed!`)
        .setDescription(`You received **${amount.toLocaleString()} ${currencyName}**! 🎉`)
        .addFields(
          { name: `${currencySymbol} Reward`, value: `+${amount.toLocaleString()}`, inline: true },
          { name: '💼 New Balance', value: balance.toLocaleString(), inline: true },
          { name: '⏰ Next Claim', value: 'In 20 hours', inline: true }
        )
        .setFooter({ text: 'Come back tomorrow for more coins! • RAVIX' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      if (err.message.startsWith('COOLDOWN:')) {
        const remaining = parseInt(err.message.split(':')[1]);
        const embed = new EmbedBuilder()
          .setColor(COLORS.WARNING)
          .setTitle('⏰ Already Claimed!')
          .setDescription(`You've already claimed your daily reward!\n\n**Next claim:** ${formatDuration(remaining)}`)
          .setFooter({ text: 'RAVIX Daily Rewards' })
          .setTimestamp();
        await interaction.editReply({ embeds: [embed] });
      } else {
        throw err;
      }
    }
  },
};
