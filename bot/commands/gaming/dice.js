import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { recordGameResult } from '../../services/playerService.js';
import { awardCoins } from '../../services/economyService.js';
import GameHistory from '../../../database/models/GameHistory.js';

const DICE_EMOJI = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('dice')
    .setDescription('Roll dice against the bot or another player!')
    .addUserOption((opt) =>
      opt.setName('opponent').setDescription('Challenge another player (optional)').setRequired(false)
    )
    .addIntegerOption((opt) =>
      opt.setName('sides')
        .setDescription('Number of sides (default: 6)')
        .setRequired(false)
        .addChoices(
          { name: '6 sides (d6)', value: 6 },
          { name: '8 sides (d8)', value: 8 },
          { name: '12 sides (d12)', value: 12 },
          { name: '20 sides (d20)', value: 20 },
          { name: '100 sides (d100)', value: 100 }
        )
    ),

  async execute(interaction) {
    const opponent = interaction.options.getUser('opponent');
    const sides = interaction.options.getInteger('sides') ?? 6;
    const { user, guild } = interaction;

    // Can't challenge yourself or bots
    if (opponent) {
      if (opponent.id === user.id) {
        await interaction.reply({ content: "❌ You can't challenge yourself!", ephemeral: true });
        return;
      }
      if (opponent.bot) {
        await interaction.reply({ content: "❌ You can't challenge a bot!", ephemeral: true });
        return;
      }
    }

    await interaction.deferReply();

    const playerRoll = Math.floor(Math.random() * sides) + 1;
    const opponentRoll = Math.floor(Math.random() * sides) + 1;
    const opponentName = opponent ? opponent.username : 'RAVIX';

    const rollEmoji = (n) => sides === 6 ? DICE_EMOJI[n - 1] : `🎲 **${n}**`;

    let result, description, coinsEarned = 0;

    if (playerRoll > opponentRoll) {
      result = 'win';
      coinsEarned = 20;
      description = `🎉 You won! Your **${playerRoll}** beat ${opponentName}'s **${opponentRoll}**!`;
    } else if (playerRoll < opponentRoll) {
      result = 'loss';
      description = `😔 You lost. ${opponentName}'s **${opponentRoll}** beat your **${playerRoll}**.`;
    } else {
      result = 'draw';
      coinsEarned = 5;
      description = `🤝 It's a tie! Both rolled **${playerRoll}**!`;
    }

    await recordGameResult(user.id, guild.id, user.username, 'dice', result);
    if (coinsEarned > 0) {
      await awardCoins(user.id, guild.id, user.username, coinsEarned, 'game_win', 'Dice roll');
    }

    if (opponent && result === 'loss') {
      await awardCoins(opponent.id, guild.id, opponent.username, 20, 'game_win', 'Dice roll win');
    }

    await GameHistory.create({
      guildId: guild.id,
      gameType: 'dice',
      players: [
        { userId: user.id, username: user.username, result, coinsEarned },
        ...(opponent ? [{ userId: opponent.id, username: opponent.username, result: result === 'win' ? 'loss' : result === 'loss' ? 'win' : 'draw', coinsEarned: result === 'loss' ? 20 : 0 }] : []),
      ],
      winner: result === 'win' ? user.id : (result === 'loss' && opponent ? opponent.id : null),
      gameData: { playerRoll, opponentRoll, sides },
    });

    const embed = new EmbedBuilder()
      .setColor(result === 'win' ? COLORS.SUCCESS : result === 'loss' ? COLORS.ERROR : COLORS.CYAN)
      .setTitle(`🎲 Dice Roll (d${sides})`)
      .setDescription(description)
      .addFields(
        { name: `${user.username}`, value: `${rollEmoji(playerRoll)}`, inline: true },
        { name: 'vs', value: '⚔️', inline: true },
        { name: opponentName, value: `${rollEmoji(opponentRoll)}`, inline: true }
      )
      .setFooter({ text: 'RAVIX • Play Together. Level Up Together.' })
      .setTimestamp();

    if (coinsEarned > 0) {
      embed.addFields({ name: '💰 Coins Earned', value: `+${coinsEarned}`, inline: true });
    }

    await interaction.editReply({ embeds: [embed] });
  },
};
