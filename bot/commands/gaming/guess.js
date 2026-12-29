import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { COLORS, GAMES } from '../../../shared/constants/index.js';
import { recordGameResult } from '../../services/playerService.js';
import { awardCoins } from '../../services/economyService.js';
import { getGuildSettings } from '../../services/guildService.js';
import GameHistory from '../../../database/models/GameHistory.js';

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('guess')
    .setDescription('Guess a number between 1 and 100!')
    .addIntegerOption((opt) =>
      opt.setName('range')
        .setDescription('Upper bound to guess within')
        .setRequired(false)
        .addChoices(
          { name: '1-10 (Easy)', value: 10 },
          { name: '1-50 (Medium)', value: 50 },
          { name: '1-100 (Hard)', value: 100 },
          { name: '1-1000 (Extreme)', value: 1000 }
        )
    ),

  async execute(interaction, client) {
    const range = interaction.options.getInteger('range') ?? 100;
    const { user, guild, channel } = interaction;
    const secret = Math.floor(Math.random() * range) + 1;
    let guesses = 0;
    const maxGuesses = range <= 10 ? 3 : range <= 50 ? 5 : range <= 100 ? 7 : 10;

    const buildEmbed = (description, color = COLORS.PRIMARY, done = false) =>
      new EmbedBuilder()
        .setColor(color)
        .setTitle('🎯 Number Guessing Game')
        .setDescription(description)
        .addFields(
          { name: 'Range', value: `1 — ${range}`, inline: true },
          { name: 'Guesses Left', value: done ? '—' : `${maxGuesses - guesses}`, inline: true }
        )
        .setFooter({ text: `${user.username}'s game • RAVIX` });

    const buildButtons = (disabled = false) => {
      const values = [
        Math.max(1, Math.floor(secret * 0.25)),
        Math.max(1, Math.floor(secret * 0.5)),
        Math.floor(secret * 1.0),
        Math.min(range, Math.floor(secret * 1.5)),
        Math.min(range, Math.floor(secret * 2.0)),
      ].map((v) => Math.floor(Math.random() * range) + 1); // randomise hints away from secret

      return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`guess_hint_${interaction.id}`).setLabel('💡 Hint').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
        new ButtonBuilder().setCustomId(`guess_give_up_${interaction.id}`).setLabel('🏳️ Give Up').setStyle(ButtonStyle.Danger).setDisabled(disabled)
      );
    };

    const msg = await interaction.reply({
      embeds: [buildEmbed(`I'm thinking of a number between **1** and **${range}**.\n\nType your guess in this channel!`)],
      components: [buildButtons()],
      fetchReply: true,
    });

    // Message collector for guesses
    const msgCollector = channel.createMessageCollector({
      filter: (m) => m.author.id === user.id && /^\d+$/.test(m.content.trim()),
      time: GAMES.TIMEOUT_MS * 2,
    });

    // Button collector for hints / give-up
    const btnCollector = msg.createMessageComponentCollector({
      filter: (i) => i.user.id === user.id,
      time: GAMES.TIMEOUT_MS * 2,
    });

    let hintsUsed = 0;

    btnCollector.on('collect', async (i) => {
      if (i.customId === `guess_hint_${interaction.id}`) {
        hintsUsed++;
        const diff = secret > range / 2 ? 'higher half' : 'lower half';
        await i.reply({ content: `💡 Hint: The number is in the **${diff}** of the range!`, ephemeral: true });
      } else if (i.customId === `guess_give_up_${interaction.id}`) {
        msgCollector.stop('giveup');
        btnCollector.stop();
        await interaction.editReply({
          embeds: [buildEmbed(`You gave up! The number was **${secret}**. 😔`, COLORS.ERROR, true)],
          components: [],
        });
        await recordGameResult(user.id, guild.id, user.username, 'numberGuess', 'loss');
      }
    });

    msgCollector.on('collect', async (m) => {
      const guess = parseInt(m.content.trim());
      guesses++;

      try { await m.delete(); } catch {}

      if (guess === secret) {
        msgCollector.stop('won');
        btnCollector.stop();

        const settings = await getGuildSettings(guild.id);
        const baseCoins = hintsUsed === 0 ? 50 : 25;
        await recordGameResult(user.id, guild.id, user.username, 'numberGuess', 'win');
        await awardCoins(user.id, guild.id, user.username, baseCoins, 'game_win', 'Number Guess win');

        await GameHistory.create({
          guildId: guild.id, gameType: 'numberGuess',
          players: [{ userId: user.id, username: user.username, result: 'win', coinsEarned: baseCoins }],
          winner: user.id,
          gameData: { secret, guesses, range, hintsUsed },
        });

        await interaction.editReply({
          embeds: [buildEmbed(
            `🎉 Correct! The number was **${secret}**!\n\nYou got it in **${guesses}** guess${guesses !== 1 ? 'es' : ''}!\n\n+${baseCoins} 🪙`,
            COLORS.SUCCESS, true
          )],
          components: [],
        });
      } else if (guesses >= maxGuesses) {
        msgCollector.stop('lost');
        btnCollector.stop();

        await recordGameResult(user.id, guild.id, user.username, 'numberGuess', 'loss');
        await interaction.editReply({
          embeds: [buildEmbed(
            `❌ Out of guesses! The number was **${secret}**.\n\nYour last guess: **${guess}** (${guess < secret ? 'too low' : 'too high'})`,
            COLORS.ERROR, true
          )],
          components: [],
        });
      } else {
        const hint = guess < secret ? '📈 Too low!' : '📉 Too high!';
        await interaction.editReply({
          embeds: [buildEmbed(`${hint}\n\nYour guess: **${guess}**`)],
          components: [buildButtons()],
        });
      }
    });

    msgCollector.on('end', (_, reason) => {
      if (reason === 'time') {
        interaction.editReply({
          embeds: [buildEmbed(`⏰ Time's up! The number was **${secret}**.`, COLORS.WARNING, true)],
          components: [],
        }).catch(() => {});
      }
    });
  },
};
