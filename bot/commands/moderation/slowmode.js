import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set slowmode on a channel')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
    .addIntegerOption((opt) =>
      opt.setName('seconds')
        .setDescription('Slowmode delay in seconds (0 to disable, max 21600)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(21600)
    )
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('Channel to apply slowmode (defaults to current)').setRequired(false)
    ),

  async execute(interaction) {
    const seconds = interaction.options.getInteger('seconds');
    const target = interaction.options.getChannel('channel') ?? interaction.channel;

    await interaction.deferReply({ ephemeral: true });

    try {
      await target.setRateLimitPerUser(seconds, `Slowmode set by ${interaction.user.tag}`);

      const msg = seconds === 0
        ? `Slowmode has been **disabled** in <#${target.id}>.`
        : `Slowmode set to **${seconds} second${seconds !== 1 ? 's' : ''}** in <#${target.id}>.`;

      await interaction.editReply({ embeds: [successEmbed('Slowmode Updated', msg)] });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('Failed', err.message)] });
    }
  },
};
