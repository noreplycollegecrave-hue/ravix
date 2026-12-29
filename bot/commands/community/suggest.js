import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { errorEmbed } from '../../utils/embeds.js';
import Suggestion from '../../../database/models/Suggestion.js';

export default {
  cooldown: 60,
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Submit a suggestion to the server staff')
    .addStringOption((opt) =>
      opt.setName('content')
        .setDescription('Your suggestion')
        .setRequired(true)
        .setMaxLength(2000)
    ),

  async execute(interaction) {
    const content = interaction.options.getString('content');
    const { user, guild, channel } = interaction;

    await interaction.deferReply({ ephemeral: true });

    const suggestion = await Suggestion.create({
      guildId: guild.id,
      userId: user.id,
      username: user.username,
      content,
    });

    const embed = new EmbedBuilder()
      .setColor(COLORS.CYAN)
      .setTitle('💡 New Suggestion')
      .setDescription(content)
      .addFields(
        { name: 'Submitted by', value: `<@${user.id}>`, inline: true },
        { name: 'Status', value: '⏳ Pending', inline: true },
        { name: '👍 Upvotes', value: '0', inline: true },
        { name: '👎 Downvotes', value: '0', inline: true }
      )
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: `ID: ${suggestion._id}` })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`suggest_up_${suggestion._id}`).setLabel('👍 Upvote').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`suggest_down_${suggestion._id}`).setLabel('👎 Downvote').setStyle(ButtonStyle.Danger)
    );

    const msg = await channel.send({ embeds: [embed], components: [row] });

    suggestion.channelId = channel.id;
    suggestion.messageId = msg.id;
    await suggestion.save();

    await interaction.editReply({ content: '✅ Your suggestion has been submitted!' });

    // Set up vote collector
    const collector = msg.createMessageComponentCollector({ time: 7 * 24 * 60 * 60 * 1000 });

    collector.on('collect', async (i) => {
      const freshSuggestion = await Suggestion.findById(suggestion._id);
      if (!freshSuggestion) return;

      const isUp = i.customId.startsWith('suggest_up_');
      const userId = i.user.id;

      if (isUp) {
        freshSuggestion.downvotes = freshSuggestion.downvotes.filter((v) => v !== userId);
        if (freshSuggestion.upvotes.includes(userId)) {
          freshSuggestion.upvotes = freshSuggestion.upvotes.filter((v) => v !== userId);
        } else {
          freshSuggestion.upvotes.push(userId);
        }
      } else {
        freshSuggestion.upvotes = freshSuggestion.upvotes.filter((v) => v !== userId);
        if (freshSuggestion.downvotes.includes(userId)) {
          freshSuggestion.downvotes = freshSuggestion.downvotes.filter((v) => v !== userId);
        } else {
          freshSuggestion.downvotes.push(userId);
        }
      }

      freshSuggestion.markModified('upvotes');
      freshSuggestion.markModified('downvotes');
      await freshSuggestion.save();

      const updatedEmbed = EmbedBuilder.from(msg.embeds[0])
        .setFields(
          { name: 'Submitted by', value: `<@${freshSuggestion.userId}>`, inline: true },
          { name: 'Status', value: freshSuggestion.status === 'pending' ? '⏳ Pending' : freshSuggestion.status, inline: true },
          { name: '👍 Upvotes', value: freshSuggestion.upvotes.length.toString(), inline: true },
          { name: '👎 Downvotes', value: freshSuggestion.downvotes.length.toString(), inline: true }
        );

      await i.update({ embeds: [updatedEmbed], components: [row] });
    });
  },
};
