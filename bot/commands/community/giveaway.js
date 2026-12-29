import { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { createGiveaway, endGiveaway } from '../../services/giveawayService.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';
import Giveaway from '../../../database/models/Giveaway.js';

const DURATION_MAP = {
  '1m': 60_000, '5m': 300_000, '10m': 600_000, '30m': 1_800_000,
  '1h': 3_600_000, '6h': 21_600_000, '12h': 43_200_000,
  '1d': 86_400_000, '3d': 259_200_000, '7d': 604_800_000,
};

export default {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Manage giveaways')
    .addSubcommand((sub) =>
      sub.setName('start')
        .setDescription('Start a new giveaway')
        .addStringOption((opt) => opt.setName('prize').setDescription('Prize for the giveaway').setRequired(true).setMaxLength(256))
        .addStringOption((opt) =>
          opt.setName('duration').setDescription('How long the giveaway runs').setRequired(true)
            .addChoices(
              { name: '1 minute', value: '1m' }, { name: '5 minutes', value: '5m' },
              { name: '10 minutes', value: '10m' }, { name: '30 minutes', value: '30m' },
              { name: '1 hour', value: '1h' }, { name: '6 hours', value: '6h' },
              { name: '12 hours', value: '12h' }, { name: '1 day', value: '1d' },
              { name: '3 days', value: '3d' }, { name: '7 days', value: '7d' }
            )
        )
        .addIntegerOption((opt) => opt.setName('winners').setDescription('Number of winners (1-20)').setRequired(true).setMinValue(1).setMaxValue(20))
        .addStringOption((opt) => opt.setName('description').setDescription('Optional description').setRequired(false))
        .addRoleOption((opt) => opt.setName('required_role').setDescription('Role required to enter').setRequired(false))
    )
    .addSubcommand((sub) =>
      sub.setName('end')
        .setDescription('End a giveaway early')
        .addStringOption((opt) => opt.setName('message_id').setDescription('Message ID of the giveaway').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('reroll')
        .setDescription('Reroll winners for a giveaway')
        .addStringOption((opt) => opt.setName('message_id').setDescription('Message ID of the ended giveaway').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('list')
        .setDescription('List active giveaways')
    ),

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();
    const { guild, member, channel } = interaction;

    if (['start', 'end', 'reroll'].includes(sub)) {
      if (!member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        return interaction.reply({ embeds: [errorEmbed('No Permission', 'You need **Manage Server** permission.')], ephemeral: true });
      }
    }

    if (sub === 'start') {
      await interaction.deferReply({ ephemeral: true });

      const durationKey = interaction.options.getString('duration');
      const durationMs = DURATION_MAP[durationKey];
      const prize = interaction.options.getString('prize');
      const winnerCount = interaction.options.getInteger('winners');
      const description = interaction.options.getString('description') ?? '';
      const requiredRole = interaction.options.getRole('required_role');

      try {
        const giveaway = await createGiveaway(channel, member.id, {
          prize, description, winnerCount, durationMs,
          requiredRole: requiredRole?.id ?? null,
        });

        await interaction.editReply({ embeds: [successEmbed('Giveaway Started!', `Giveaway for **${prize}** started in <#${channel.id}>!`)] });
      } catch (err) {
        await interaction.editReply({ embeds: [errorEmbed('Failed', err.message)] });
      }

    } else if (sub === 'end') {
      await interaction.deferReply({ ephemeral: true });

      const messageId = interaction.options.getString('message_id');
      const giveaway = await Giveaway.findOne({ guildId: guild.id, messageId, status: 'active' });

      if (!giveaway) {
        return interaction.editReply({ embeds: [errorEmbed('Not Found', 'No active giveaway found with that message ID.')] });
      }

      await endGiveaway(giveaway._id.toString(), client);
      await interaction.editReply({ embeds: [successEmbed('Giveaway Ended', `Giveaway for **${giveaway.prize}** has been ended.`)] });

    } else if (sub === 'reroll') {
      await interaction.deferReply({ ephemeral: false });

      const messageId = interaction.options.getString('message_id');
      const giveaway = await Giveaway.findOne({ guildId: guild.id, messageId, status: 'ended' });

      if (!giveaway) {
        return interaction.editReply({ embeds: [errorEmbed('Not Found', 'No ended giveaway found with that message ID.')] });
      }

      const newWinners = rerollWinners(giveaway.participants, giveaway.winnerCount);
      giveaway.winners = newWinners;
      await giveaway.save();

      const mentions = newWinners.map((w) => `<@${w}>`).join(', ');
      await interaction.editReply({
        content: newWinners.length > 0
          ? `🎉 New winner(s): ${mentions}! Congratulations on winning **${giveaway.prize}**!`
          : '❌ No eligible participants to reroll.',
      });

    } else if (sub === 'list') {
      await interaction.deferReply();

      const giveaways = await Giveaway.find({ guildId: guild.id, status: 'active' }).sort({ endsAt: 1 }).limit(10);

      if (giveaways.length === 0) {
        return interaction.editReply({ embeds: [new EmbedBuilder().setColor(COLORS.WARNING).setTitle('🎉 No Active Giveaways').setDescription('There are no active giveaways right now.')] });
      }

      const description = giveaways.map((g) =>
        `🎉 **${g.prize}** | Ends <t:${Math.floor(g.endsAt.getTime() / 1000)}:R> | ${g.winnerCount} winner(s) | ${g.participants.length} entries`
      ).join('\n');

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(COLORS.PRIMARY)
          .setTitle(`🎉 Active Giveaways — ${guild.name}`)
          .setDescription(description)
          .setTimestamp()],
      });
    }
  },
};

function rerollWinners(participants, count) {
  const shuffled = [...participants].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
