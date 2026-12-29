import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { getOrCreateWallet } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Check your coin balance')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('User to check (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user') ?? interaction.user;
    await interaction.deferReply();

    const [wallet, settings] = await Promise.all([
      getOrCreateWallet(target.id, interaction.guild.id, target.username),
      getGuildSettings(interaction.guild.id),
    ]);

    const { currencyName = 'Coins', currencySymbol = '🪙' } = settings.economy || {};

    const embed = new EmbedBuilder()
      .setColor(COLORS.PINK)
      .setTitle(`${currencySymbol} ${target.username}'s Wallet`)
      .setThumbnail(target.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: `${currencySymbol} Wallet`, value: wallet.balance.toLocaleString(), inline: true },
        { name: '🏦 Bank', value: wallet.bank.toLocaleString(), inline: true },
        { name: '💎 Total Earned', value: wallet.totalEarned.toLocaleString(), inline: true },
        { name: '💸 Total Spent', value: wallet.totalSpent.toLocaleString(), inline: true },
      )
      .setFooter({ text: `RAVIX ${currencyName} System` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
