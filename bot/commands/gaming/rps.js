import {
  SlashCommandBuilder, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle
} from 'discord.js';
import { COLORS, GAMES } from '../../../shared/constants/index.js';
import { recordGameResult } from '../../services/playerService.js';
import { awardCoins } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import GameHistory from '../../../database/models/GameHistory.js';
import GameSession from '../../../database/models/GameSession.js';
import logger from '../../utils/logger.js';

const CHOICES = { rock: '🪨', paper: '📄', scissors: '✂️' };
const OUTCOMES = {
  rock: { rock: 'draw', paper: 'loss', scissors: 'win' },
  paper: { rock: 'win', paper: 'draw', scissors: 'loss' },
  scissors: { rock: 'loss', paper: 'win', scissors: 'draw' },
};

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('rps')
    .setDescription('Play Rock Paper Scissors!')
    .addUserOption((opt) =>
      opt.setName('opponent').setDescription('Challenge a specific player (leave empty to play against RAVIX)').setRequired(false)
    ),

  async execute(interaction, client) {
    const opponent = interaction.options.getUser('opponent');
    const { user, guild, channel } = interaction;

    if (opponent) {
      if (opponent.id === user.id) {
        return interaction.reply({ content: "❌ You can't challenge yourself!", ephemeral: true });
      }
      if (opponent.bot) {
        return interaction.reply({ content: "❌ Bots don't play RPS (except me 🦊)!", ephemeral: true });
      }
    }

    // VS Bot mode
    if (!opponent) {
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('rps_bot_rock').setLabel('🪨 Rock').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('rps_bot_paper').setLabel('📄 Paper').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('rps_bot_scissors').setLabel('✂️ Scissors').setStyle(ButtonStyle.Secondary)
      );

      const embed = new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('🎮 Rock Paper Scissors vs RAVIX')
        .setDescription('Make your choice! 🦊')
        .setFooter({ text: `Challenge by ${user.username}` });

      const msg = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

      const collector = msg.createMessageComponentCollector({
        filter: (i) => i.user.id === user.id && i.customId.startsWith('rps_bot_'),
        time: GAMES.TIMEOUT_MS,
        max: 1,
      });

      collector.on('collect', async (i) => {
        const playerChoice = i.customId.replace('rps_bot_', '');
        const botChoice = Object.keys(CHOICES)[Math.floor(Math.random() * 3)];
        const result = OUTCOMES[playerChoice][botChoice];

        const settings = await getGuildSettings(guild.id);
        const { win: coinWin = 25, loss: coinLoss = 0, draw: coinDraw = 10 } = settings.gaming?.coinRewards || {};

        let coinsEarned = 0;
        if (result === 'win') coinsEarned = coinWin;
        else if (result === 'draw') coinsEarned = coinDraw;

        await recordGameResult(user.id, guild.id, user.username, 'rps', result);
        if (coinsEarned > 0) await awardCoins(user.id, guild.id, user.username, coinsEarned, 'game_win', 'RPS');

        await GameHistory.create({
          guildId: guild.id,
          gameType: 'rps',
          players: [{ userId: user.id, username: user.username, result, coinsEarned }],
          winner: result === 'win' ? user.id : null,
          gameData: { playerChoice, botChoice },
        });

        const resultText = { win: '🎉 You Win!', loss: '😔 You Lose!', draw: '🤝 It\'s a Draw!' }[result];
        const resultColor = { win: COLORS.SUCCESS, loss: COLORS.ERROR, draw: COLORS.CYAN }[result];

        const resultEmbed = new EmbedBuilder()
          .setColor(resultColor)
          .setTitle(`🎮 RPS — ${resultText}`)
          .addFields(
            { name: `${user.username}`, value: `${CHOICES[playerChoice]} ${playerChoice}`, inline: true },
            { name: 'vs', value: '⚔️', inline: true },
            { name: '🦊 RAVIX', value: `${CHOICES[botChoice]} ${botChoice}`, inline: true }
          )
          .setFooter({ text: coinsEarned > 0 ? `+${coinsEarned} coins earned!` : 'Better luck next time!' });

        await i.update({ embeds: [resultEmbed], components: [] });
      });

      collector.on('end', (_, reason) => {
        if (reason === 'time') {
          interaction.editReply({ components: [], embeds: [
            new EmbedBuilder().setColor(COLORS.WARNING).setTitle('⏰ Time\'s Up!').setDescription('RPS challenge expired.')
          ]}).catch(() => {});
        }
      });

      return;
    }

    // Multiplayer mode
    const session = await GameSession.create({
      guildId: guild.id,
      channelId: channel.id,
      gameType: 'rps',
      status: 'active',
      players: [
        { userId: user.id, username: user.username, isReady: false },
        { userId: opponent.id, username: opponent.username, isReady: false },
      ],
      gameData: { choices: {} },
      expiresAt: new Date(Date.now() + GAMES.TIMEOUT_MS),
    });

    if (!client.activeGames) client.activeGames = new Map();
    client.activeGames.set(session._id.toString(), createRPSHandler(session, interaction, client));

    const challengeEmbed = new EmbedBuilder()
      .setColor(COLORS.PRIMARY)
      .setTitle('🎮 Rock Paper Scissors Challenge!')
      .setDescription(
        `<@${user.id}> has challenged <@${opponent.id}> to RPS!\n\n` +
        `Both players must click their choice. Choices are hidden until both have picked.`
      )
      .setFooter({ text: 'You have 60 seconds to make a choice.' });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`game_rps_rock_${session._id}`).setLabel('🪨 Rock').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId(`game_rps_paper_${session._id}`).setLabel('📄 Paper').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId(`game_rps_scissors_${session._id}`).setLabel('✂️ Scissors').setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({ content: `<@${opponent.id}>`, embeds: [challengeEmbed], components: [row] });

    // Auto-expire
    setTimeout(async () => {
      client.activeGames?.delete(session._id.toString());
      await GameSession.deleteOne({ _id: session._id });
    }, GAMES.TIMEOUT_MS + 5000);
  },
};

function createRPSHandler(session, originalInteraction, client) {
  const choices = {};
  const players = [session.players[0].userId, session.players[1].userId];

  return {
    async handleButton(interaction) {
      const { user, customId } = interaction;
      const choice = customId.split('_')[2]; // rock/paper/scissors

      if (!players.includes(user.id)) {
        return interaction.reply({ content: "❌ You're not in this game!", ephemeral: true });
      }

      if (choices[user.id]) {
        return interaction.reply({ content: "✅ You've already made your choice!", ephemeral: true });
      }

      choices[user.id] = choice;

      await interaction.reply({
        content: `✅ You chose **${CHOICES[choice]} ${choice}**! Waiting for the other player...`,
        ephemeral: true,
      });

      // Check if both players have chosen
      if (Object.keys(choices).length === 2) {
        const [p1Id, p2Id] = players;
        const p1Choice = choices[p1Id];
        const p2Choice = choices[p2Id];
        const p1Name = session.players[0].username;
        const p2Name = session.players[1].username;

        const p1Result = OUTCOMES[p1Choice][p2Choice];
        const p2Result = OUTCOMES[p2Choice][p1Choice];

        const settings = await getGuildSettings(session.guildId);
        const { win: coinWin = 25, loss: coinLoss = 0, draw: coinDraw = 10 } = settings.gaming?.coinRewards || {};

        await Promise.all([
          recordGameResult(p1Id, session.guildId, p1Name, 'rps', p1Result),
          recordGameResult(p2Id, session.guildId, p2Name, 'rps', p2Result),
        ]);

        if (p1Result !== 'loss') await awardCoins(p1Id, session.guildId, p1Name, p1Result === 'win' ? coinWin : coinDraw, 'game_win', 'RPS');
        if (p2Result !== 'loss') await awardCoins(p2Id, session.guildId, p2Name, p2Result === 'win' ? coinWin : coinDraw, 'game_win', 'RPS');

        await GameHistory.create({
          guildId: session.guildId,
          gameType: 'rps',
          players: [
            { userId: p1Id, username: p1Name, result: p1Result, coinsEarned: p1Result === 'win' ? coinWin : p1Result === 'draw' ? coinDraw : 0 },
            { userId: p2Id, username: p2Name, result: p2Result, coinsEarned: p2Result === 'win' ? coinWin : p2Result === 'draw' ? coinDraw : 0 },
          ],
          winner: p1Result === 'win' ? p1Id : (p2Result === 'win' ? p2Id : null),
          gameData: { p1Choice, p2Choice },
        });

        const resultText = p1Result === 'win' ? `🎉 <@${p1Id}> wins!` : p2Result === 'win' ? `🎉 <@${p2Id}> wins!` : "🤝 It's a Draw!";
        const resultColor = p1Result === 'draw' ? COLORS.CYAN : COLORS.PRIMARY;

        const resultEmbed = new EmbedBuilder()
          .setColor(resultColor)
          .setTitle(`🎮 RPS — ${p1Result === 'draw' ? "Draw!" : "Result!"}`)
          .setDescription(resultText)
          .addFields(
            { name: p1Name, value: `${CHOICES[p1Choice]} ${p1Choice}`, inline: true },
            { name: 'vs', value: '⚔️', inline: true },
            { name: p2Name, value: `${CHOICES[p2Choice]} ${p2Choice}`, inline: true }
          )
          .setFooter({ text: 'RAVIX • Play Together. Level Up Together.' });

        await originalInteraction.editReply({ embeds: [resultEmbed], components: [] });
        client.activeGames?.delete(session._id.toString());
        await GameSession.deleteOne({ _id: session._id });
      }
    },
  };
}
