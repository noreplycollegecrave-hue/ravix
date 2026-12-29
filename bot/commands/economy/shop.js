import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { deductCoins, getOrCreateWallet } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

export const SHOP_ITEMS = [
  { id: 'lucky_charm', name: '🍀 Lucky Charm', price: 250, description: 'A collectible charm for your inventory.' },
  { id: 'fox_badge', name: '🦊 Cyber Fox Badge', price: 500, description: 'Show your RAVIX pride.' },
  { id: 'crown', name: '👑 Royal Crown', price: 2500, description: 'A status symbol for top earners.' },
  { id: 'trophy', name: '🏆 Champion Trophy', price: 5000, description: 'Awarded to dedicated server legends.' },
  { id: 'shield', name: '🛡️ Guardian Shield', price: 750, description: 'A decorative shield for your profile bag.' },
];

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('shop')
    .setDescription('Browse and buy items from the server shop')
    .addSubcommand((sub) =>
      sub.setName('list').setDescription('Browse available items')
    )
    .addSubcommand((sub) =>
      sub.setName('buy')
        .setDescription('Purchase an item from the shop')
        .addStringOption((opt) =>
          opt.setName('item')
            .setDescription('Item to buy')
            .setRequired(true)
            .addChoices(...SHOP_ITEMS.map((i) => ({ name: `${i.name} (${i.price})`, value: i.id })))
        )
        .addIntegerOption((opt) =>
          opt.setName('quantity')
            .setDescription('How many to buy (default 1)')
            .setMinValue(1)
            .setMaxValue(20)
            .setRequired(false)
        )
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { user, guild } = interaction;
    const settings = await getGuildSettings(guild.id);
    const { currencyName = 'Coins', currencySymbol = '🪙' } = settings.economy || {};

    if (sub === 'list') {
      const embed = new EmbedBuilder()
        .setColor(COLORS.PINK)
        .setTitle(`🛍️ RAVIX Shop`)
        .setDescription(
          SHOP_ITEMS.map(
            (i) => `**${i.name}** — ${currencySymbol} ${i.price.toLocaleString()}\n> ${i.description} \`/shop buy item:${i.id}\``
          ).join('\n\n')
        )
        .setFooter({ text: `Buy with /shop buy • ${currencyName}` })
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    // buy
    await interaction.deferReply({ ephemeral: true });

    const itemId = interaction.options.getString('item');
    const quantity = interaction.options.getInteger('quantity') ?? 1;
    const item = SHOP_ITEMS.find((i) => i.id === itemId);

    if (!item) {
      return interaction.editReply({ embeds: [errorEmbed('Not Found', 'That item does not exist in the shop.')] });
    }

    const totalCost = item.price * quantity;

    try {
      await getOrCreateWallet(user.id, guild.id, user.username);
      const wallet = await deductCoins(
        user.id,
        guild.id,
        user.username,
        totalCost,
        'shop_purchase',
        `Bought ${quantity}x ${item.name}`
      );

      const existing = wallet.inventory.find((entry) => entry.itemId === item.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        wallet.inventory.push({
          itemId: item.id,
          name: item.name,
          quantity,
          purchasedAt: new Date(),
        });
      }
      wallet.markModified('inventory');
      await wallet.save();

      return interaction.editReply({
        embeds: [
          successEmbed(
            'Purchase Complete!',
            `You bought **${quantity}× ${item.name}** for ${currencySymbol} **${totalCost.toLocaleString()}**.\n` +
            `New balance: ${currencySymbol} **${wallet.balance.toLocaleString()}**`
          ),
        ],
      });
    } catch (err) {
      return interaction.editReply({
        embeds: [errorEmbed('Purchase Failed', err.message === 'Insufficient balance' ? `You need ${currencySymbol} **${totalCost.toLocaleString()}** to buy this.` : err.message)],
      });
    }
  },
};
