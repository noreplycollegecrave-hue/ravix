import {
  SlashCommandBuilder, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle
} from 'discord.js';
import { COLORS, GAMES } from '../../../shared/constants/index.js';
import { recordGameResult } from '../../services/playerService.js';
import { awardCoins } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import { sendError } from '../../utils/response.js';
import GameHistory from '../../../database/models/GameHistory.js';
import GameSession from '../../../database/models/GameSession.js';

const EMPTY = '⬜';
const MARKS = { X: '❌', O: '⭕' };
const WIN_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // cols
  [0,4,8],[2,4,6]           // diags
];

function checkWinner(board) {
  for (const [a,b,c] of WIN_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'draw' : null;
}

function buildBoard(board, disabled = false) {
  const rows = [];
  for (let r = 0; r < 3; r++) {
    const row = new ActionRowBuilder();
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const cell = board[idx];
      const btn = new ButtonBuilder()
        .setCustomId(`game_ttt_${idx}_SESSIONID`)
        .setLabel(cell ? MARKS[cell] : EMPTY)
        .setStyle(cell === 'X' ? ButtonStyle.Danger : cell === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setDisabled(disabled || !!cell);
      row.addComponents(btn);
    }
    rows.push(row);
  }
  return rows;
}

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('tictactoe')
    .setDescription('Play Tic-Tac-Toe against another player!')
    .addUserOption((opt) =>
      opt.setName('opponent').setDescription('Player to challenge').setRequired(true)
    ),

  async execute(interaction, client) {
    const opponent = interaction.options.getUser('opponent');
    const { user, guild, channel } = interaction;

    if (!opponent) {
      return sendError(
        interaction,
        'Missing Opponent',
        'Please mention a player to challenge!\nExample: `/tictactoe opponent:@friend` or `!!!tictactoe @friend`',
        { ephemeral: true }
      );
    }
    if (opponent.id === user.id) return sendError(interaction, 'Invalid Opponent', "You can't challenge yourself!", { ephemeral: true });
    if (opponent.bot) return sendError(interaction, 'Invalid Opponent', "Bots can't play TicTacToe!", { ephemeral: true });

    const session = await GameSession.create({
      guildId: guild.id,
      channelId: channel.id,
      gameType: 'tictactoe',
      status: 'active',
      players: [
        { userId: user.id, username: user.username },
        { userId: opponent.id, username: opponent.username },
      ],
      gameData: {
        board: Array(9).fill(null),
        currentTurn: user.id,
        marks: { [user.id]: 'X', [opponent.id]: 'O' },
      },
      expiresAt: new Date(Date.now() + GAMES.TIMEOUT_MS * 10),
    });

    const sessionId = session._id.toString();
    if (!client.activeGames) client.activeGames = new Map();

    const getEmbed = (board, currentTurnId, status = 'active') => {
      const isXTurn = currentTurnId === user.id;
      return new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('❌⭕ Tic-Tac-Toe')
        .setDescription(
          status === 'active'
            ? `It's ${isXTurn ? `❌ <@${user.id}>` : `⭕ <@${opponent.id}>`}'s turn!`
            : status
        )
        .addFields(
          { name: `❌ ${user.username}`, value: 'Player 1', inline: true },
          { name: 'vs', value: '⚔️', inline: true },
          { name: `⭕ ${opponent.username}`, value: 'Player 2', inline: true }
        )
        .setFooter({ text: 'RAVIX • TicTacToe' });
    };

    const buildBoardWithId = (board, disabled) => {
      return Array.from({ length: 3 }, (_, r) => {
        const row = new ActionRowBuilder();
        for (let c = 0; c < 3; c++) {
          const idx = r * 3 + c;
          const cell = board[idx];
          row.addComponents(
            new ButtonBuilder()
              .setCustomId(`game_ttt_${idx}_${sessionId}`)
              .setLabel(cell ? MARKS[cell] : EMPTY)
              .setStyle(cell === 'X' ? ButtonStyle.Danger : cell === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
              .setDisabled(disabled || !!cell)
          );
        }
        return row;
      });
    };

    const msg = await interaction.reply({
      content: `<@${opponent.id}>, you've been challenged!`,
      embeds: [getEmbed(session.gameData.board, user.id)],
      components: buildBoardWithId(session.gameData.board, false),
      fetchReply: true,
    });

    session.messageId = msg.id;
    await session.save();

    client.activeGames.set(sessionId, {
      async handleButton(btnInteraction) {
        const { user: btnUser, customId } = btnInteraction;
        const idx = parseInt(customId.split('_')[2]);

        // Reload session from DB
        const sess = await GameSession.findById(sessionId);
        if (!sess || sess.status !== 'active') {
          return btnInteraction.reply({ content: '❌ This game has ended.', ephemeral: true });
        }

        const { board, currentTurn, marks } = sess.gameData;
        const players = [sess.players[0].userId, sess.players[1].userId];

        if (!players.includes(btnUser.id)) {
          return btnInteraction.reply({ content: "❌ You're not in this game!", ephemeral: true });
        }
        if (btnUser.id !== currentTurn) {
          return btnInteraction.reply({ content: "❌ It's not your turn!", ephemeral: true });
        }
        if (board[idx]) {
          return btnInteraction.reply({ content: "❌ That cell is already taken!", ephemeral: true });
        }

        board[idx] = marks[btnUser.id];
        const winner = checkWinner(board);

        const nextTurn = players.find((p) => p !== btnUser.id);
        sess.gameData.board = board;
        sess.gameData.currentTurn = nextTurn;
        sess.markModified('gameData');

        if (winner) {
          sess.status = 'finished';
          sess.endedAt = new Date();
          sess.winner = winner === 'draw' ? null : btnUser.id;
          await sess.save();

          const settings = await getGuildSettings(guild.id);
          const { win: coinWin = 25, draw: coinDraw = 10 } = settings.gaming?.coinRewards || {};

          let p1Result, p2Result;
          if (winner === 'draw') {
            p1Result = p2Result = 'draw';
          } else {
            p1Result = winner === marks[user.id] ? 'win' : 'loss';
            p2Result = winner === marks[opponent.id] ? 'win' : 'loss';
          }

          await Promise.all([
            recordGameResult(user.id, guild.id, user.username, 'tictactoe', p1Result),
            recordGameResult(opponent.id, guild.id, opponent.username, 'tictactoe', p2Result),
          ]);

          if (p1Result === 'win') await awardCoins(user.id, guild.id, user.username, coinWin, 'game_win', 'TicTacToe win');
          if (p2Result === 'win') await awardCoins(opponent.id, guild.id, opponent.username, coinWin, 'game_win', 'TicTacToe win');
          if (winner === 'draw') {
            await awardCoins(user.id, guild.id, user.username, coinDraw, 'game_win', 'TicTacToe draw');
            await awardCoins(opponent.id, guild.id, opponent.username, coinDraw, 'game_win', 'TicTacToe draw');
          }

          await GameHistory.create({
            guildId: guild.id, gameType: 'tictactoe',
            players: [
              { userId: user.id, username: user.username, result: p1Result, coinsEarned: p1Result === 'win' ? coinWin : p1Result === 'draw' ? coinDraw : 0 },
              { userId: opponent.id, username: opponent.username, result: p2Result, coinsEarned: p2Result === 'win' ? coinWin : p2Result === 'draw' ? coinDraw : 0 },
            ],
            winner: winner !== 'draw' ? btnUser.id : null,
            gameData: { board, moves: board.filter(Boolean).length },
          });

          const statusText = winner === 'draw'
            ? "🤝 It's a Draw!"
            : `🎉 <@${btnUser.id}> (${MARKS[marks[btnUser.id]]}) wins!`;

          await btnInteraction.update({
            embeds: [getEmbed(board, null, statusText)],
            components: buildBoardWithId(board, true),
          });

          client.activeGames?.delete(sessionId);
        } else {
          await sess.save();
          await btnInteraction.update({
            embeds: [getEmbed(board, nextTurn)],
            components: buildBoardWithId(board, false),
          });
        }
      },
    });

    // Auto cleanup
    setTimeout(async () => {
      const sess = await GameSession.findById(sessionId);
      if (sess?.status === 'active') {
        sess.status = 'timeout';
        await sess.save();
      }
      client.activeGames?.delete(sessionId);
    }, GAMES.TIMEOUT_MS * 10);
  },
};
