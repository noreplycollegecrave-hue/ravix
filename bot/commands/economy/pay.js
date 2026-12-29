// ============================================================
// RAVIX — /pay (Atomic peer-to-peer transfer)
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply } from '../../utils/response.js';
import { payUser } from '../../games/services/economyService.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('pay')
    .setDescription('Send RAVIX COINS to another member atomically')
    .addUserOption((opt) => opt.setName('user').setDescription('Recipient').setRequired(true))
    .addIntegerOption((opt) =>
      opt.setName('amount').setDescription('Amount to send').setRequired(true).setMinValue(1).setMaxValue(1_000_000)
    ),

  async execute(interaction) {
    const recipient = interaction.options.getUser('user', true);
    const amount = interaction.options.getInteger('amount', true);

    if (recipient.bot) {
      await safeReply(interaction, { embeds: [errorEmbed('Invalid Recipient', 'You cannot send coins to a bot.')] }, { ephemeral: true });
      return;
    }

    await safeDefer(interaction);

    try {
      const result = await payUser({
        guildId: interaction.guild.id,
        fromUserId: interaction.user.id,
        fromUsername: interaction.user.username,
        toUserId: recipient.id,
        toUsername: recipient.username,
        amount,
        idempotencyKey: `pay:${interaction.id}`,
      });

      await safeReply(interaction, {
        embeds: [
          successEmbed(
            'Transfer Complete',
            `<@${interaction.user.id}> sent **${amount.toLocaleString()} RAVIX COINS** to <@${recipient.id}>.\n` +
              `Your new balance: **${result.sender.balance.toLocaleString()}**`
          ),
        ],
      });
    } catch (err) {
      await safeReply(interaction, { embeds: [errorEmbed('Transfer Failed', err.message)] });
    }
  },
};
