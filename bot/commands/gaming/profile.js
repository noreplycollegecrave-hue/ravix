import { SlashCommandBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
import { getOrCreatePlayer, getPlayerRank } from '../../services/playerService.js';
import { getOrCreateWallet } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import Player from '../../../database/models/Player.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription("View a player's gaming profile")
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
    const currencySymbol = settings.economy?.currencySymbol ?? '💎';
    const avatarUrl = target.displayAvatarURL({ size: 256 });

    const embed = withBrandAuthor(baseEmbed(COLORS.PRIMARY), 'RAVIX • PLAYER PROFILE', avatarUrl)
      .setTitle(`🦊 ${target.username}`)
      .setDescription(`Member since **${new Date(player.createdAt).toLocaleDateString()}**\n${BRAND_DIVIDER}`)
      .setThumbnail(avatarUrl)
      .addFields(
        { name: '⭐ Level', value: `\`LVL ${level}\``, inline: true },
        { name: '✨ Total XP', value: `\`${player.totalXp.toLocaleString()}\``, inline: true },
        { name: '🏆 Rank', value: `\`#${rankData?.rank ?? '?'}\``, inline: true },
        {
          name: `📊 XP Progress • ${progressPercent}%`,
          value: `\`${progressBar}\` **${xpIntoLevel.toLocaleString()}** / ${xpForNextLevel.toLocaleString()} XP`,
          inline: false,
        },
        { name: '🎮 Played', value: `\`${player.gamesPlayed.toLocaleString()}\``, inline: true },
        { name: '🥇 Wins', value: `\`${player.gamesWon.toLocaleString()}\``, inline: true },
        { name: '📈 Win Rate', value: `\`${winRate}%\``, inline: true },
        { name: '🔥 Streak', value: `\`${player.winStreak}\``, inline: true },
        { name: '🏅 Best Streak', value: `\`${player.bestWinStreak}\``, inline: true },
        { name: `${currencySymbol} ${currencyName}`, value: `\`${wallet.balance.toLocaleString()}\``, inline: true },
        {
          name: `🏆 Achievements (${player.achievements.length})`,
          value: player.achievements.length > 0
            ? player.achievements.slice(0, 6).map((a) => `\`${a.name}\``).join('  ')
            : '*None unlocked yet — play games to earn badges!*',
          inline: false,
        }
      );

    await interaction.editReply({ embeds: [embed] });
  },
};

function buildProgressBar(current, max, length = 12) {
  const filled = Math.max(0, Math.min(length, Math.floor((current / max) * length)));
  return '▓'.repeat(filled) + '░'.repeat(length - filled);
}
