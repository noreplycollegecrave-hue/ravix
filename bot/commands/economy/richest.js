import { SlashCommandBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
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

    const { currencyName = 'Coins', currencySymbol = '💎' } = settings.economy || {};
    const iconUrl = guild.iconURL?.({ size: 256 }) ?? null;

    if (entries.length === 0) {
      return interaction.editReply({
        embeds: [
          withBrandAuthor(baseEmbed(COLORS.WARNING), 'RAVIX • ECONOMY', iconUrl)
            .setTitle(`💎 Richest Players — ${guild.name}`)
            .setDescription(`No wallets found yet. Use \`/daily\` or \`/work\` to earn ${currencyName}!`),
        ],
      });
    }

    const description = entries
      .map((entry, i) => {
        const medal = MEDALS[i] ?? `\`#${String(i + 1).padStart(2, '0')}\``;
        const total = (entry.balance || 0) + (entry.bank || 0);
        return `${medal} **${entry.username}** — ${currencySymbol} \`${total.toLocaleString()}\` *(wallet: ${entry.balance.toLocaleString()})*`;
      })
      .join('\n');

    const embed = withBrandAuthor(baseEmbed(COLORS.PINK), 'RAVIX • WEALTH LEADERBOARD', iconUrl)
      .setTitle(`💎 Richest Players — ${guild.name}`)
      .setThumbnail(iconUrl)
      .setDescription(`${BRAND_DIVIDER}\n${description}`);

    await interaction.editReply({ embeds: [embed] });
  },
};
