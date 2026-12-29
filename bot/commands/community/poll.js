import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import Poll from '../../../database/models/Poll.js';
import { v4 as uuidv4 } from 'uuid';

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Create an interactive poll')
    .addStringOption((opt) => opt.setName('question').setDescription('The poll question').setRequired(true).setMaxLength(500))
    .addStringOption((opt) => opt.setName('option1').setDescription('Option 1').setRequired(true))
    .addStringOption((opt) => opt.setName('option2').setDescription('Option 2').setRequired(true))
    .addStringOption((opt) => opt.setName('option3').setDescription('Option 3').setRequired(false))
    .addStringOption((opt) => opt.setName('option4').setDescription('Option 4').setRequired(false))
    .addBooleanOption((opt) => opt.setName('multi_vote').setDescription('Allow multiple choices').setRequired(false)),

  async execute(interaction, client) {
    const question = interaction.options.getString('question');
    const options = [
      interaction.options.getString('option1'),
      interaction.options.getString('option2'),
      interaction.options.getString('option3'),
      interaction.options.getString('option4'),
    ].filter(Boolean);
    const multiVote = interaction.options.getBoolean('multi_vote') ?? false;
    const { user, guild, channel } = interaction;

    await interaction.deferReply();

    const pollData = options.map((label) => ({ label, votes: [], emoji: null }));

    const poll = await Poll.create({
      guildId: guild.id,
      channelId: channel.id,
      creatorId: user.id,
      question,
      options: pollData,
      multiVote,
      status: 'active',
    });

    const pollId = poll._id.toString();

    const embed = buildPollEmbed(question, pollData, user, multiVote);

    // Build vote buttons
    const rows = [];
    const BUTTON_STYLES = [ButtonStyle.Primary, ButtonStyle.Success, ButtonStyle.Secondary, ButtonStyle.Danger];
    const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

    const row = new ActionRowBuilder();
    options.forEach((opt, i) => {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`poll_vote_${pollId}_${i}`)
          .setLabel(`${OPTION_LETTERS[i]}: ${opt}`)
          .setStyle(BUTTON_STYLES[i])
      );
    });
    rows.push(row);

    const msg = await interaction.editReply({ embeds: [embed], components: rows, fetchReply: true });

    poll.messageId = msg.id;
    await poll.save();

    // Set up collector
    const collector = msg.createMessageComponentCollector({ time: 7 * 24 * 60 * 60 * 1000 });

    collector.on('collect', async (i) => {
      if (!i.customId.startsWith('poll_vote_')) return;

      const parts = i.customId.split('_');
      const optionIndex = parseInt(parts[3]);
      const freshPoll = await Poll.findById(pollId);

      if (!freshPoll || freshPoll.status !== 'active') {
        return i.reply({ content: '❌ This poll has ended.', ephemeral: true });
      }

      const userId = i.user.id;

      if (!multiVote) {
        // Remove previous vote
        for (const opt of freshPoll.options) {
          opt.votes = opt.votes.filter((v) => v !== userId);
        }
      }

      const targetOption = freshPoll.options[optionIndex];
      if (targetOption.votes.includes(userId)) {
        targetOption.votes = targetOption.votes.filter((v) => v !== userId);
        await freshPoll.save();
        await i.update({ embeds: [buildPollEmbed(question, freshPoll.options, { username: user.username }, multiVote)] });
        await i.followUp({ content: `✅ Removed your vote for **${targetOption.label}**.`, ephemeral: true });
      } else {
        targetOption.votes.push(userId);
        freshPoll.markModified('options');
        await freshPoll.save();
        await i.update({ embeds: [buildPollEmbed(question, freshPoll.options, { username: user.username }, multiVote)] });
        await i.followUp({ content: `✅ Voted for **${targetOption.label}**!`, ephemeral: true });
      }
    });
  },
};

function buildPollEmbed(question, options, creator, multiVote) {
  const totalVotes = options.reduce((sum, o) => sum + o.votes.length, 0);
  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  const description = options.map((opt, i) => {
    const votes = opt.votes.length;
    const percent = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
    const bar = '█'.repeat(Math.floor(percent / 10)) + '░'.repeat(10 - Math.floor(percent / 10));
    return `**${OPTION_LETTERS[i]}: ${opt.label}**\n${bar} ${percent}% (${votes} vote${votes !== 1 ? 's' : ''})`;
  }).join('\n\n');

  return new EmbedBuilder()
    .setColor(COLORS.CYAN)
    .setTitle(`📊 ${question}`)
    .setDescription(description)
    .addFields(
      { name: 'Total Votes', value: totalVotes.toString(), inline: true },
      { name: 'Multi-Vote', value: multiVote ? 'Enabled' : 'Disabled', inline: true }
    )
    .setFooter({ text: `Poll by ${creator.username} • Click to vote!` })
    .setTimestamp();
}
