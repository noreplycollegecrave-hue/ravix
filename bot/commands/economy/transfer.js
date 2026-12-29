import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS, ECONOMY } from '../../../shared/constants/index.js';
import { transferCoins } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import { sendError } from '../../utils/response.js';

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('transfer')
    .setDescription('Send coins to another player')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('Player to send coins to').setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt.setName('amount')
        .setDescription('Amount to transfer')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(ECONOMY.MAX_TRANSFER)
    ),

  async execute(interaction) {
    const recipient = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    const { user, guild } = interaction;

    if (!recipient || !amount) {
      return sendError(
        interaction,
        'Missing Arguments',
        'Usage: `/transfer user:@friend amount:100`',
        { ephemeral: true }
      );
    }
    if (recipient.id === user.id) {
      return sendError(interaction, 'Invalid Transfer', "You can't transfer coins to yourself!", { ephemeral: true });
    }
    if (recipient.bot) {
      return sendError(interaction, 'Invalid Transfer', "Bots can't hold coins!", { ephemeral: true });
    }

    await interaction.deferReply();

    const settings = await getGuildSettings(guild.id);
    const { currencyName = 'Coins', currencySymbol = '🪙' } = settings.economy || {};

    try {
      const { sender } = await transferCoins(
        user.id, recipient.id, guild.id, amount,
        user.username, recipient.username
      );

      const embed = new EmbedBuilder()
        .setColor(COLORS.SUCCESS)
        .setTitle(`${currencySymbol} Transfer Complete!`)
        .setDescription(`You sent **${amount.toLocaleString()} ${currencyName}** to <@${recipient.id}>!`)
        .addFields(
          { name: `${currencySymbol} Sent`, value: amount.toLocaleString(), inline: true },
          { name: 'Recipient', value: recipient.username, inline: true },
          { name: '💼 Your Balance', value: sender.balance.toLocaleString(), inline: true }
        )
        .setFooter({ text: 'RAVIX Economy' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (err) {
      if (err.message === 'Insufficient balance') {
        return interaction.editReply({
          embeds: [new EmbedBuilder()
            .setColor(COLORS.ERROR)
            .setTitle('❌ Insufficient Balance')
            .setDescription(`You don't have enough ${currencyName} to transfer **${amount.toLocaleString()}**!`)
            .setFooter({ text: 'RAVIX Economy' })],
        });
      }
      throw err;
    }
  },
};
