import {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from 'discord.js';
import { COLORS, GAMES, EMOJIS, getStickerArray } from '../../../shared/constants/index.js';
import { recordGameResult } from '../../services/playerService.js';
import { awardCoins } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
import { sendError } from '../../utils/response.js';
import GameHistory from '../../../database/models/GameHistory.js';
import GameSession from '../../../database/models/GameSession.js';

const EMPTY = EMOJIS.TTT_EMPTY;
const MARKS = { X: EMOJIS.TTT_X, O: EMOJIS.TTT_O };
const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],            // diags
];

function checkWinner(board) {
  for (const [a, b, c] of WIN_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'draw' : null;
}

function pickBotMove(board) {
  const empty = board.map((v, i) => (v ? -1 : i)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  // 1. Take winning move for O
  for (const i of empty) {
    board[i] = 'O';
    if (checkWinner(board) === 'O') { board[i] = null; return i; }
    board[i] = null;
  }
  // 2. Block player's winning move for X
  for (const i of empty) {
    board[i] = 'X';
    if (checkWinner(board) === 'X') { board[i] = null; return i; }
    board[i] = null;
  }
  // 3. Center
  if (!board[4]) return 4;
  // 4. Random corner
  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  // 5. Random remaining
  return empty[Math.floor(Math.random() * empty.length)];
}

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('tictactoe')
    .setDescription('Play Tic-Tac-Toe against RAVIX Bot or another player!')
    .addUserOption((opt) =>
      opt.setName('opponent').setDescription('Optional player to challenge (leave empty to play RAVIX Bot)').setRequired(false)
    ),

  async execute(interaction, client) {
    const rawOpponent = interaction.options.getUser('opponent');
    const { user, guild, channel } = interaction;

    if (rawOpponent && rawOpponent.id === user.id) {
      return sendError(interaction, 'Invalid Opponent', "You can't challenge yourself!", { ephemeral: true });
    }
    if (rawOpponent && rawOpponent.bot && rawOpponent.id !== client.user?.id) {
      return sendError(interaction, 'Invalid Opponent', "You can only play against **RAVIX Bot** or a human player!", { ephemeral: true });
    }

    const vsBot = !rawOpponent || rawOpponent.id === client.user?.id;
    const opponent = vsBot
      ? { id: client.user?.id ?? 'ravix-bot', username: client.user?.username ?? 'RAVIX', bot: true }
      : rawOpponent;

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
        vsBot,
      },
      expiresAt: new Date(Date.now() + GAMES.TIMEOUT_MS * 10),
    });

    const sessionId = session._id.toString();
    if (!client.activeGames) client.activeGames = new Map();

    const getEmbed = (currentTurnId, status = 'active') => {
      const isXTurn = currentTurnId === user.id;
      const modeLabel = vsBot ? 'SOLO VS RAVIX' : 'PVP DUEL';
      return withBrandAuthor(baseEmbed(COLORS.PRIMARY), `RAVIX • TIC-TAC-TOE (${modeLabel})`)
        .setTitle('❌⭕ Tic-Tac-Toe')
        .setDescription(
          status === 'active'
            ? `It's ${isXTurn ? `❌ <@${user.id}>` : `⭕ ${vsBot ? '**RAVIX**' : `<@${opponent.id}>`}`}'s turn!\n${BRAND_DIVIDER}`
            : `${status}\n${BRAND_DIVIDER}`
        )
        .addFields(
          { name: `❌ ${user.username}`, value: '`Player 1`', inline: true },
          { name: 'VS', value: '⚔️', inline: true },
          { name: `⭕ ${opponent.username}`, value: vsBot ? '`RAVIX Bot`' : '`Player 2`', inline: true }
        );
    };

    const buildBoardWithId = (board, disabled) =>
      Array.from({ length: 3 }, (_, r) => {
        const row = new ActionRowBuilder();
        for (let c = 0; c < 3; c++) {
          const idx = r * 3 + c;
          const cell = board[idx];
          row.addComponents(
            new ButtonBuilder()
              .setCustomId(`game_ttt_${idx}_${sessionId}`)
              .setLabel(cell ? MARKS[cell] : EMPTY)
              .setStyle(cell === 'X' ? ButtonStyle.Danger : cell === 'O' ? ButtonStyle.Primary : ButtonStyle.Secondary)
              .setDisabled(disabled || Boolean(cell))
          );
        }
        return row;
      });

    const msg = await interaction.reply({
      content: vsBot ? undefined : `<@${opponent.id}>, you've been challenged by <@${user.id}>!`,
      embeds: [getEmbed(user.id)],
      components: buildBoardWithId(session.gameData.board, false),
      fetchReply: true,
    });

    session.messageId = msg.id;
    await session.save();

    const finishGame = async (sess, board, winnerMark, btnInteraction) => {
      const settings = await getGuildSettings(guild.id).catch(() => ({}));
      const { win: coinWin = 25, draw: coinDraw = 10 } = settings.gaming?.coinRewards || {};

      const statusText = winnerMark === 'draw'
        ? `${EMOJIS.HANDSHAKE} **It's a Draw!** (+${coinDraw} coins)`
        : winnerMark === 'X'
          ? `${EMOJIS.PARTY} <@${user.id}> (${MARKS.X}) **wins!** (+${coinWin} coins)`
          : vsBot
            ? `${EMOJIS.BOT} **RAVIX Bot** (${MARKS.O}) **wins!** GG!`
            : `${EMOJIS.PARTY} <@${opponent.id}> (${MARKS.O}) **wins!** (+${coinWin} coins)`;

      const stickerIds = winnerMark === 'draw' ? getStickerArray('DRAW') : getStickerArray('VICTORY');

      // Update Discord UI IMMEDIATELY so we never exceed Discord's 3-second interaction timeout
      await btnInteraction.update({
        embeds: [getEmbed(null, statusText)],
        components: buildBoardWithId(board, true),
        ...(stickerIds.length ? { stickers: stickerIds } : {}),
      });

      client.activeGames?.delete(sessionId);

      // Persist session, stats, rewards & history safely
      sess.status = 'finished';
      sess.endedAt = new Date();
      sess.winner = winnerMark === 'draw' ? null : winnerMark === 'X' ? user.id : opponent.id;
      sess.gameData.board = board;
      sess.markModified('gameData');
      await sess.save().catch(() => {});

      const p1Result = winnerMark === 'draw' ? 'draw' : winnerMark === 'X' ? 'win' : 'loss';
      const p2Result = winnerMark === 'draw' ? 'draw' : winnerMark === 'O' ? 'win' : 'loss';

      const tasks = [recordGameResult(user.id, guild.id, user.username, 'tictactoe', p1Result).catch(() => {})];
      if (!vsBot) tasks.push(recordGameResult(opponent.id, guild.id, opponent.username, 'tictactoe', p2Result).catch(() => {}));
      await Promise.all(tasks);

      if (p1Result === 'win') await awardCoins(user.id, guild.id, user.username, coinWin, 'game_win', 'TicTacToe win').catch(() => {});
      if (p1Result === 'draw') await awardCoins(user.id, guild.id, user.username, coinDraw, 'game_win', 'TicTacToe draw').catch(() => {});
      if (!vsBot && p2Result === 'win') await awardCoins(opponent.id, guild.id, opponent.username, coinWin, 'game_win', 'TicTacToe win').catch(() => {});
      if (!vsBot && p2Result === 'draw') await awardCoins(opponent.id, guild.id, opponent.username, coinDraw, 'game_win', 'TicTacToe draw').catch(() => {});

      const historyPlayers = [
        { userId: user.id, username: user.username, result: p1Result, coinsEarned: p1Result === 'win' ? coinWin : p1Result === 'draw' ? coinDraw : 0 },
      ];
      if (!vsBot) {
        historyPlayers.push({ userId: opponent.id, username: opponent.username, result: p2Result, coinsEarned: p2Result === 'win' ? coinWin : p2Result === 'draw' ? coinDraw : 0 });
      }
      await GameHistory.create({
        guildId: guild.id,
        sessionId,
        gameType: 'tictactoe',
        players: historyPlayers,
        winner: winnerMark === 'draw' ? null : winnerMark === 'X' ? user.id : opponent.id,
        gameData: { board, moves: board.filter(Boolean).length, vsBot },
      }).catch(() => {});
    };

    client.activeGames.set(sessionId, {
      async handleButton(btnInteraction) {
        const { user: btnUser, customId } = btnInteraction;
        const idx = parseInt(customId.split('_')[2], 10);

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
          return btnInteraction.reply({ content: '❌ That cell is already taken!', ephemeral: true });
        }

        // Player move
        board[idx] = marks[btnUser.id];
        let winner = checkWinner(board);
        if (winner) {
          return finishGame(sess, board, winner, btnInteraction);
        }

        // Solo mode: RAVIX Bot plays immediately as O
        if (sess.gameData.vsBot) {
          const botIdx = pickBotMove(board);
          if (botIdx !== -1) {
            board[botIdx] = 'O';
            winner = checkWinner(board);
            if (winner) {
              return finishGame(sess, board, winner, btnInteraction);
            }
          }
          sess.gameData.board = board;
          sess.gameData.currentTurn = user.id;
          sess.markModified('gameData');
          await sess.save();
          return btnInteraction.update({
            embeds: [getEmbed(user.id)],
            components: buildBoardWithId(board, false),
          });
        }

        // PvP mode: hand turn to opponent
        const nextTurn = players.find((p) => p !== btnUser.id);
        sess.gameData.board = board;
        sess.gameData.currentTurn = nextTurn;
        sess.markModified('gameData');
        await sess.save();
        await btnInteraction.update({
          embeds: [getEmbed(nextTurn)],
          components: buildBoardWithId(board, false),
        });
      },
    });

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
