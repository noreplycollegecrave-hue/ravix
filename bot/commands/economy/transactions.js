// ============================================================
// RAVIX — /transactions
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { getTransactionHistory } from '../../games/services/economyService.js';
import { discordTimestamp } from '../../utils/formatters.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('transactions')
    .setDescription('View your recent RAVIX COINS transaction history'),

  async execute(interaction) {
    await safeDefer(interaction, { ephemeral: true });

    const history = await getTransactionHistory(interaction.guild.id, interaction.user.id, 10);

    const description =
      history.length > 0
        ? history
            .map((tx) => {
              const sign = tx.amount >= 0 ? '+' : '';
              return `• **${sign}${tx.amount.toLocaleString()}** — \`${tx.type}\` ${tx.description ? `(${tx.description})` : ''} ${discordTimestamp(tx.createdAt, 'R')}`;
            })
            .join('\n')
        : 'No transactions recorded yet.';

    const embed = baseEmbed(COLORS.PINK)
      .setTitle(`📜 ${interaction.user.username}'s Transactions`)
      .setDescription(description);

    await safeReply(interaction, { embeds: [embed] });
  },
};
