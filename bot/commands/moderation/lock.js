import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Lock a channel (prevent members from sending messages)')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('Channel to lock (defaults to current)').setRequired(false)
    )
    .addStringOption((opt) =>
      opt.setName('reason').setDescription('Reason for locking').setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getChannel('channel') ?? interaction.channel;
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const { member, guild } = interaction;

    await interaction.deferReply({ ephemeral: true });

    if (!target.isTextBased()) {
      return interaction.editReply({ embeds: [errorEmbed('Invalid Channel', 'This command only works on text channels.')] });
    }

    try {
      await target.permissionOverwrites.edit(guild.roles.everyone, {
        SendMessages: false,
        AddReactions: false,
      }, { reason: `${reason} | Mod: ${member.user.tag}` });

      await target.send({
        embeds: [errorEmbed('Channel Locked', `🔒 This channel has been locked by <@${member.id}>.\n**Reason:** ${reason}`)],
      }).catch(() => {});

      await interaction.editReply({
        embeds: [successEmbed('Channel Locked', `<#${target.id}> has been locked.`)],
      });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('Lock Failed', err.message)] });
    }
  },
};
