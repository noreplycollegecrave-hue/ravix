import { SlashCommandBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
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

    const { currencyName = 'Coins', currencySymbol = '💎' } = settings.economy || {};
    const netWorth = (wallet.balance || 0) + (wallet.bank || 0);
    const avatarUrl = target.displayAvatarURL({ size: 256 });

    const embed = withBrandAuthor(baseEmbed(COLORS.PINK), `RAVIX • ${currencyName.toUpperCase()} WALLET`, avatarUrl)
      .setTitle(`${currencySymbol} ${target.username}'s Wallet`)
      .setDescription(`Total Net Worth: **${currencySymbol} ${netWorth.toLocaleString()}**\n${BRAND_DIVIDER}`)
      .setThumbnail(avatarUrl)
      .addFields(
        { name: `${currencySymbol} Wallet`, value: `\`${wallet.balance.toLocaleString()}\``, inline: true },
        { name: '🏦 Bank', value: `\`${wallet.bank.toLocaleString()}\``, inline: true },
        { name: '📈 Earned', value: `\`${wallet.totalEarned.toLocaleString()}\``, inline: true },
        { name: '📉 Spent', value: `\`${wallet.totalSpent.toLocaleString()}\``, inline: true }
      );

    await interaction.editReply({ embeds: [embed] });
  },
};
