import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { COLORS, GAMES } from '../../../shared/constants/index.js';
import { recordGameResult } from '../../services/playerService.js';
import { awardCoins } from '../../services/economyService.js';
import GameHistory from '../../../database/models/GameHistory.js';

// Built-in question bank (expandable)
const QUESTIONS = [
  { q: 'What is the capital of France?', options: ['Berlin', 'London', 'Paris', 'Madrid'], answer: 2 },
  { q: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], answer: 1 },
  { q: 'What is 12 × 12?', options: ['132', '144', '156', '168'], answer: 1 },
  { q: 'Who wrote Romeo and Juliet?', options: ['Dickens', 'Hemingway', 'Shakespeare', 'Austen'], answer: 2 },
  { q: 'What language is the Discord.js library written in?', options: ['Python', 'Java', 'JavaScript', 'C++'], answer: 2 },
  { q: 'What is the chemical symbol for water?', options: ['O2', 'CO2', 'H2O', 'NaCl'], answer: 2 },
  { q: 'How many sides does a hexagon have?', options: ['5', '6', '7', '8'], answer: 1 },
  { q: 'What is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], answer: 3 },
  { q: 'Which animal is the fastest on land?', options: ['Lion', 'Cheetah', 'Leopard', 'Tiger'], answer: 1 },
  { q: 'What year did World War II end?', options: ['1943', '1944', '1945', '1946'], answer: 2 },
  { q: 'What is the square root of 144?', options: ['11', '12', '13', '14'], answer: 1 },
  { q: 'Which programming language uses "def" for functions?', options: ['JavaScript', 'Java', 'Python', 'C#'], answer: 2 },
];

const LETTERS = ['A', 'B', 'C', 'D'];
const BTN_STYLES = [ButtonStyle.Primary, ButtonStyle.Success, ButtonStyle.Secondary, ButtonStyle.Danger];

function shuffleQuestions(n = 5) {
  const shuffled = [...QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

export default {
  cooldown: 15,
  data: new SlashCommandBuilder()
    .setName('quiz')
    .setDescription('Test your knowledge in a quick-fire quiz!')
    .addIntegerOption((opt) =>
      opt.setName('questions')
        .setDescription('Number of questions (3–10)')
        .setRequired(false)
        .setMinValue(3)
        .setMaxValue(10)
    ),

  async execute(interaction, client) {
    const count = interaction.options.getInteger('questions') ?? 5;
    const questions = shuffleQuestions(count);
    const { user, guild, channel } = interaction;

    let score = 0;
    let currentIdx = 0;

    const askQuestion = async (msgToEdit) => {
      if (currentIdx >= questions.length) {
        // Quiz done
        const passed = score >= Math.ceil(questions.length * 0.6);
        const result = passed ? 'win' : 'loss';
        const coinsEarned = passed ? score * 10 : 0;

        await recordGameResult(user.id, guild.id, user.username, 'quiz', result);
        if (coinsEarned > 0) await awardCoins(user.id, guild.id, user.username, coinsEarned, 'game_win', 'Quiz');

        await GameHistory.create({
          guildId: guild.id, gameType: 'quiz',
          players: [{ userId: user.id, username: user.username, result, coinsEarned }],
          winner: passed ? user.id : null,
          gameData: { score, total: questions.length },
        });

        const pct = Math.round((score / questions.length) * 100);
        const finalEmbed = new EmbedBuilder()
          .setColor(passed ? COLORS.SUCCESS : COLORS.ERROR)
          .setTitle(passed ? '🎉 Quiz Complete — You Passed!' : '😔 Quiz Complete')
          .setDescription(`**${score}/${questions.length}** correct (${pct}%)${coinsEarned > 0 ? `\n\n+${coinsEarned} 🪙 coins earned!` : ''}`)
          .setFooter({ text: 'RAVIX Quiz' });

        await msgToEdit.edit({ embeds: [finalEmbed], components: [] });
        return;
      }

      const q = questions[currentIdx];
      const embed = new EmbedBuilder()
        .setColor(COLORS.CYAN)
        .setTitle(`🧠 Question ${currentIdx + 1}/${questions.length}`)
        .setDescription(`**${q.q}**`)
        .addFields({ name: '⏱️ Time', value: '20 seconds', inline: true },
                   { name: '✅ Score', value: `${score}/${currentIdx}`, inline: true })
        .setFooter({ text: `${user.username}'s quiz • RAVIX` });

      const row = new ActionRowBuilder().addComponents(
        q.options.map((opt, i) =>
          new ButtonBuilder()
            .setCustomId(`quiz_ans_${i}_${interaction.id}`)
            .setLabel(`${LETTERS[i]}: ${opt}`)
            .setStyle(BTN_STYLES[i])
        )
      );

      let questionMsg;
      if (!msgToEdit) {
        questionMsg = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });
      } else {
        await msgToEdit.edit({ embeds: [embed], components: [row] });
        questionMsg = msgToEdit;
      }

      const collector = questionMsg.createMessageComponentCollector({
        filter: (i) => i.user.id === user.id && i.customId.startsWith(`quiz_ans_`),
        time: 20_000,
        max: 1,
      });

      collector.on('collect', async (btnInt) => {
        const chosenIdx = parseInt(btnInt.customId.split('_')[2]);
        const correct = chosenIdx === q.answer;
        if (correct) score++;

        const resultEmbed = new EmbedBuilder()
          .setColor(correct ? COLORS.SUCCESS : COLORS.ERROR)
          .setTitle(correct ? '✅ Correct!' : '❌ Wrong!')
          .setDescription(`The answer was: **${LETTERS[q.answer]}: ${q.options[q.answer]}**`)
          .setFooter({ text: `Score: ${score}/${currentIdx + 1}` });

        await btnInt.update({ embeds: [resultEmbed], components: [] });
        currentIdx++;

        setTimeout(() => askQuestion(questionMsg), 1500);
      });

      collector.on('end', (_, reason) => {
        if (reason === 'time') {
          currentIdx++;
          const timeoutEmbed = new EmbedBuilder()
            .setColor(COLORS.WARNING)
            .setTitle('⏰ Time\'s up!')
            .setDescription(`The answer was: **${LETTERS[q.answer]}: ${q.options[q.answer]}**`);

          questionMsg.edit({ embeds: [timeoutEmbed], components: [] }).then(() => {
            setTimeout(() => askQuestion(questionMsg), 1500);
          });
        }
      });

      return questionMsg;
    };

    await askQuestion(null);
  },
};
