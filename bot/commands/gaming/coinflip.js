import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { COLORS, GAMES } from '../../../shared/constants/index.js';
import { recordGameResult, getOrCreatePlayer } from '../../services/playerService.js';
import { awardCoins } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import GameHistory from '../../../database/models/GameHistory.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('coinflip')
    .setDescription('Flip a coin and bet on the outcome!')
    .addStringOption((opt) =>
      opt.setName('choice')
        .setDescription('Heads or tails?')
        .setRequired(true)
        .addChoices(
          { name: '🪙 Heads', value: 'heads' },
          { name: '🌟 Tails', value: 'tails' }
        )
    )
    .addIntegerOption((opt) =>
      opt.setName('bet')
        .setDescription('Amount of coins to bet (optional)')
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(1000)
    ),

  async execute(interaction) {
    const choice = interaction.options.getString('choice');
    const bet = interaction.options.getInteger('bet') ?? 0;
    const { user, guild } = interaction;

    await interaction.deferReply();

    const settings = await getGuildSettings(guild.id);
    const player = await getOrCreatePlayer(user.id, guild.id, user.username);

    // The flip
    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    const won = result === choice;

    const choiceEmoji = choice === 'heads' ? '🪙' : '🌟';
    const resultEmoji = result === 'heads' ? '🪙' : '🌟';

    // Award XP and coins
    const { win: coinWin = 25, loss: coinLoss = 0 } = settings.gaming?.coinRewards || {};
    const xpAmount = won ? 20 : 5;
    const coinsEarned = won ? (bet > 0 ? bet : coinWin) : (bet > 0 ? -bet : coinLoss);

    await recordGameResult(user.id, guild.id, user.username, 'coinflip', won ? 'win' : 'loss');

    if (won && coinsEarned > 0) {
      await awardCoins(user.id, guild.id, user.username, coinsEarned, 'game_win', 'Coin flip win');
    } else if (!won && bet > 0) {
      try {
        const { deductCoins } = await import('../../services/economyService.js');
        await deductCoins(user.id, guild.id, user.username, bet, 'game_loss', 'Coin flip loss');
      } catch {
        // Insufficient balance — still record game
      }
    }

    await GameHistory.create({
      guildId: guild.id,
      gameType: 'coinflip',
      players: [{
        userId: user.id,
        username: user.username,
        result: won ? 'win' : 'loss',
        xpEarned: xpAmount,
        coinsEarned: won ? coinsEarned : 0,
      }],
      winner: won ? user.id : null,
      gameData: { choice, result, bet },
    });

    const embed = new EmbedBuilder()
      .setColor(won ? COLORS.SUCCESS : COLORS.ERROR)
      .setTitle(won ? '🎉 You Won!' : '😔 You Lost!')
      .setDescription(
        `You chose ${choiceEmoji} **${choice.charAt(0).toUpperCase() + choice.slice(1)}**\n` +
        `The coin landed on ${resultEmoji} **${result.charAt(0).toUpperCase() + result.slice(1)}**\n\n` +
        (won ? `✨ **+${xpAmount} XP**` : '') +
        (bet > 0 ? `\n${won ? `💰 +${bet} coins` : `💸 -${bet} coins`}` : '')
      )
      .addFields(
        { name: 'Result', value: won ? '✅ WIN' : '❌ LOSS', inline: true },
        { name: 'Outcome', value: `${resultEmoji} ${result}`, inline: true }
      )
      .setFooter({ text: 'RAVIX • Play Together. Level Up Together.' })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
