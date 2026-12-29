// ============================================================
// RAVIX — /games
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: false,
  data: new SlashCommandBuilder()
    .setName('games')
    .setDescription('Browse all RAVIX games and challenges'),

  async execute(interaction) {
    const embed = baseEmbed(COLORS.PRIMARY)
      .setTitle('🎮 RAVIX Arcade')
      .setDescription('Choose a game below to play, earn XP, unlock achievements, and climb the leaderboards!')
      .addFields(
        { name: '🪨 Rock Paper Scissors', value: '`/rps` — Solo vs bot or challenge a player', inline: true },
        { name: '❌ Tic-Tac-Toe', value: '`/tictactoe @player` — Interactive 3×3 board', inline: true },
        { name: '🧠 Quiz Battle', value: '`/quiz` — 7 categories, timed multiple choice', inline: true },
        { name: '🔢 Number Guessing', value: '`/guess` — Easy, medium, or hard hints', inline: true },
        { name: '🎲 Dice Game', value: '`/dice` — Roll multiple custom-sided dice', inline: true },
        { name: '🪙 Coin Flip', value: '`/coinflip` — Heads or tails for coins & XP', inline: true },
        { name: '📅 Daily Challenges', value: '`/challenge daily` — Complete objectives for bonus rewards', inline: true },
        { name: '⚔️ Player Challenges', value: '`/challenge player` — Send a tracked PvP invite', inline: true },
        { name: '🏆 Progress', value: '`/profile` • `/stats` • `/achievements` • `/leaderboard`', inline: true }
      );

    await safeReply(interaction, { embeds: [embed] });
  },
};
