// ============================================================
// RAVIX — /leaderboard (Server & Global, XP/Level/Wins/Coins/Games)
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { getLeaderboardData, getPlayerRankPosition } from '../../games/services/leaderboardService.js';

const MEDALS = ['🥇', '🥈', '🥉'];

export default {
  cooldown: 10,
  permissions: [],
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View server or global RAVIX leaderboards')
    .addStringOption((opt) =>
      opt
        .setName('type')
        .setDescription('Leaderboard metric')
        .setRequired(false)
        .addChoices(
          { name: '⭐ XP', value: 'xp' },
          { name: '⚡ Level', value: 'level' },
          { name: '🏆 Wins', value: 'wins' },
          { name: '🪙 Coins', value: 'coins' },
          { name: '🎮 Games Played', value: 'games' }
        )
    )
    .addStringOption((opt) =>
      opt
        .setName('scope')
        .setDescription('Server or global ranking')
        .setRequired(false)
        .addChoices(
          { name: '🏰 Server', value: 'server' },
          { name: '🌐 Global', value: 'global' }
        )
    )
    .addIntegerOption((opt) =>
      opt.setName('page').setDescription('Page number (10 per page)').setMinValue(1).setRequired(false)
    ),

  async execute(interaction) {
    const type = interaction.options.getString('type') ?? 'xp';
    const scope = interaction.options.getString('scope') ?? 'server';
    const page = interaction.options.getInteger('page') ?? 1;

    await safeDefer(interaction);

    const { entries, total, pages } = await getLeaderboardData({
      type,
      guildId: interaction.guild.id,
      scope,
      page,
      limit: 10,
    });

    const scopeLabel = scope === 'global' ? 'Global' : interaction.guild.name;
    const titleMap = {
      xp: `⭐ XP Leaderboard — ${scopeLabel}`,
      level: `⚡ Level Leaderboard — ${scopeLabel}`,
      wins: `🏆 Wins Leaderboard — ${scopeLabel}`,
      coins: `🪙 Coins Leaderboard — ${scopeLabel}`,
      games: `🎮 Games Played — ${scopeLabel}`,
    };

    if (entries.length === 0) {
      await safeReply(interaction, {
        embeds: [
          baseEmbed(COLORS.WARNING)
            .setTitle(titleMap[type])
            .setDescription('No players ranked yet. Play games to climb the board!'),
        ],
      });
      return;
    }

    const offset = (page - 1) * 10;
    const lines = entries.map((entry, idx) => {
      const rank = offset + idx + 1;
      const badge = MEDALS[rank - 1] ?? `**${rank}.**`;
      let stat;
      if (type === 'coins') stat = `🪙 ${(entry.balance || 0).toLocaleString()}`;
      else if (type === 'wins') stat = `${entry.gamesWon || 0} wins (${entry.gamesPlayed || 0} played)`;
      else if (type === 'games') stat = `${entry.gamesPlayed || 0} games played`;
      else if (type === 'level') stat = `Lv.${entry.level || 0} (${(entry.totalXp || 0).toLocaleString()} XP)`;
      else stat = `${(entry.totalXp || 0).toLocaleString()} XP (Lv.${entry.level || 0})`;
      return `${badge} **${entry.username}** — ${stat}`;
    });

    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle(titleMap[type])
      .setDescription(lines.join('\n'));

    if (scope === 'server' && type !== 'coins') {
      const rankData = await getPlayerRankPosition(interaction.guild.id, interaction.user.id);
      if (rankData) {
        embed.addFields({
          name: '📍 Your Server Rank',
          value: `#${rankData.rank} — Lv.${rankData.player.level || 0} (${(rankData.player.totalXp || 0).toLocaleString()} XP)`,
          inline: false,
        });
      }
    }

    embed.setFooter({ text: `Page ${page}/${pages} • ${total} player(s) • RAVIX` });
    await safeReply(interaction, { embeds: [embed] });
  },
};
