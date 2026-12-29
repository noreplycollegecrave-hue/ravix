import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { errorEmbed, successEmbed } from '../../utils/embeds.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Unlock a previously locked channel')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
    .addChannelOption((opt) =>
      opt.setName('channel').setDescription('Channel to unlock (defaults to current)').setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getChannel('channel') ?? interaction.channel;
    const { member, guild } = interaction;

    await interaction.deferReply({ ephemeral: true });

    try {
      await target.permissionOverwrites.edit(guild.roles.everyone, {
        SendMessages: null,
        AddReactions: null,
      }, { reason: `Unlocked by ${member.user.tag}` });

      await target.send({
        embeds: [successEmbed('Channel Unlocked', `🔓 This channel has been unlocked by <@${member.id}>.`)],
      }).catch(() => {});

      await interaction.editReply({
        embeds: [successEmbed('Channel Unlocked', `<#${target.id}> has been unlocked.`)],
      });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('Unlock Failed', err.message)] });
    }
  },
};
