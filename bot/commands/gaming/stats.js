// ============================================================
// RAVIX — /stats
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed, errorEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';
import Player from '../../../database/models/Player.js';
import GameHistory from '../../../database/models/GameHistory.js';
import { GAME_LABELS } from '../../games/utils/gameConstants.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('View detailed gaming statistics from stored match history')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('Player to inspect (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user') ?? interaction.user;
    await safeDefer(interaction);

    const player = await Player.findOne({ guildId: interaction.guild.id, userId: target.id }).lean();
    if (!player) {
      await safeReply(interaction, {
        embeds: [errorEmbed('No Stats Yet', `<@${target.id}> hasn't played any games in this server yet.`)],
      });
      return;
    }

    if (player.profileVisibility === 'private' && target.id !== interaction.user.id) {
      await safeReply(interaction, {
        embeds: [errorEmbed('Private Profile', 'This player has set their profile visibility to private.')],
      });
      return;
    }

    const recentMatches = await GameHistory.find({
      guildId: interaction.guild.id,
      'players.userId': target.id,
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const played = player.gamesPlayed || 0;
    const won = player.gamesWon || 0;
    const winRate = played > 0 ? ((won / played) * 100).toFixed(1) : '0.0';
    const favorite = player.favoriteGame ? GAME_LABELS[player.favoriteGame] ?? player.favoriteGame : 'None';

    const recentText =
      recentMatches.length > 0
        ? recentMatches
            .map((m) => {
              const p = m.players.find((pl) => pl.userId === target.id);
              const label = GAME_LABELS[m.gameType] ?? m.gameType;
              return `• **${label}** — \`${(p?.result ?? 'draw').toUpperCase()}\` (+${p?.xpEarned ?? 0} XP)`;
            })
            .join('\n')
        : 'No matches recorded yet.';

    const embed = baseEmbed(COLORS.CYAN)
      .setTitle(`📊 ${target.username}'s Gaming Stats`)
      .setThumbnail(target.displayAvatarURL?.({ size: 256 }) ?? null)
      .addFields(
        { name: '🎮 Played', value: `\`${played}\``, inline: true },
        { name: '🏆 Wins', value: `\`${won}\``, inline: true },
        { name: '📈 Win Rate', value: `\`${winRate}%\``, inline: true },
        { name: '💔 Losses', value: `\`${player.gamesLost || 0}\``, inline: true },
        { name: '🤝 Draws', value: `\`${player.gamesDraw || 0}\``, inline: true },
        { name: '⭐ Favorite Game', value: favorite, inline: true },
        { name: '✨ Total XP', value: `\`${(player.totalXp || 0).toLocaleString()}\``, inline: true },
        { name: '🪙 Coins', value: `\`${(player.coins || 0).toLocaleString()}\``, inline: true },
        { name: '🔥 Best Streak', value: `\`${player.bestWinStreak || 0}\``, inline: true },
        { name: '🕒 Recent Matches', value: recentText, inline: false }
      );

    await safeReply(interaction, { embeds: [embed] });
  },
};
