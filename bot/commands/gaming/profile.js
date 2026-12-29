import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { getOrCreatePlayer, getPlayerRank } from '../../services/playerService.js';
import { getOrCreateWallet } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import Player from '../../../database/models/Player.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('View a player\'s gaming profile')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('Player to view (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user') ?? interaction.user;
    const { guild } = interaction;

    const [player, rankData, wallet, settings] = await Promise.all([
      getOrCreatePlayer(target.id, guild.id, target.username),
      getPlayerRank(target.id, guild.id),
      getOrCreateWallet(target.id, guild.id, target.username),
      getGuildSettings(guild.id),
    ]);

    const { level, xpIntoLevel, xpForNextLevel } = Player.levelFromXp(player.totalXp);
    const progressPercent = Math.floor((xpIntoLevel / xpForNextLevel) * 100);
    const progressBar = buildProgressBar(xpIntoLevel, xpForNextLevel);

    const winRate = player.gamesPlayed > 0
      ? ((player.gamesWon / player.gamesPlayed) * 100).toFixed(1)
      : '0.0';

    const currencyName = settings.economy?.currencyName ?? 'Coins';
    const currencySymbol = settings.economy?.currencySymbol ?? '🪙';

    const embed = new EmbedBuilder()
      .setColor(COLORS.PRIMARY)
      .setTitle(`🦊 ${target.username}'s Profile`)
      .setThumbnail(target.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: '⭐ Level', value: level.toString(), inline: true },
        { name: '✨ Total XP', value: player.totalXp.toLocaleString(), inline: true },
        { name: '🏆 Server Rank', value: `#${rankData?.rank ?? '?'}`, inline: true },
        {
          name: `📊 Level Progress (${progressPercent}%)`,
          value: `${progressBar}\n${xpIntoLevel.toLocaleString()} / ${xpForNextLevel.toLocaleString()} XP`,
          inline: false,
        },
        { name: '🎮 Games Played', value: player.gamesPlayed.toLocaleString(), inline: true },
        { name: '🥇 Wins', value: player.gamesWon.toLocaleString(), inline: true },
        { name: '📈 Win Rate', value: `${winRate}%`, inline: true },
        { name: '🔥 Win Streak', value: player.winStreak.toString(), inline: true },
        { name: '🏆 Best Streak', value: player.bestWinStreak.toString(), inline: true },
        { name: `${currencySymbol} ${currencyName}`, value: wallet.balance.toLocaleString(), inline: true },
        {
          name: '🏅 Achievements',
          value: player.achievements.length > 0
            ? player.achievements.slice(0, 5).map((a) => `${a.name}`).join(', ')
            : 'None yet',
          inline: false,
        },
      )
      .setFooter({ text: `Member since ${new Date(player.createdAt).toLocaleDateString()}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};

function buildProgressBar(current, max, length = 10) {
  const filled = Math.floor((current / max) * length);
  const empty = length - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}
