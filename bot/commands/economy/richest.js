import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { getEconomyLeaderboard } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';

const MEDALS = ['🥇', '🥈', '🥉'];

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('richest')
    .setDescription('View the richest players in this server'),

  async execute(interaction) {
    await interaction.deferReply();

    const { guild } = interaction;
    const [entries, settings] = await Promise.all([
      getEconomyLeaderboard(guild.id, 10),
      getGuildSettings(guild.id),
    ]);

    const { currencyName = 'Coins', currencySymbol = '🪙' } = settings.economy || {};

    if (entries.length === 0) {
      return interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(COLORS.WARNING)
            .setTitle(`💰 Richest Players — ${guild.name}`)
            .setDescription(`No wallets found yet. Use \`/daily\` or \`/work\` to earn ${currencyName}!`)
            .setFooter({ text: `RAVIX ${currencyName} System` }),
        ],
      });
    }

    const description = entries
      .map((entry, i) => {
        const medal = MEDALS[i] ?? `**${i + 1}.**`;
        const total = (entry.balance || 0) + (entry.bank || 0);
        return `${medal} **${entry.username}** — ${currencySymbol} ${total.toLocaleString()} *(wallet: ${entry.balance.toLocaleString()})*`;
      })
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor(COLORS.PINK)
      .setTitle(`💰 Richest Players — ${guild.name}`)
      .setDescription(description)
      .setFooter({ text: `RAVIX ${currencyName} Leaderboard` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
