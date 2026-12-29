import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } from 'discord.js';
import GuildSettings from '../../../database/models/GuildSettings.js';
import { baseEmbed } from '../../utils/embeds.js';
import { sendError, sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageRoles],
  botPermissions: [PermissionsBitField.Flags.ManageRoles],
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Manage self-assignable role panels and auto-roles')
    .addSubcommand((sub) =>
      sub
        .setName('panel')
        .setDescription('Post a button role toggle panel for a safe role')
        .addRoleOption((opt) => opt.setName('role').setDescription('Role to make self-assignable').setRequired(true))
        .addStringOption((opt) => opt.setName('label').setDescription('Button label (optional)').setMaxLength(80).setRequired(false))
    )
    .addSubcommand((sub) =>
      sub
        .setName('autorole')
        .setDescription('Add or remove a role assigned automatically on join')
        .addStringOption((opt) =>
          opt.setName('action').setDescription('Add or remove').setRequired(true).addChoices({ name: 'Add', value: 'add' }, { name: 'Remove', value: 'remove' })
        )
        .addRoleOption((opt) => opt.setName('role').setDescription('Target role').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild } = interaction;
    const role = interaction.options.getRole('role', true);

    // Role safety checks: never assign Administrator or roles above the bot
    if (role.permissions.has(PermissionsBitField.Flags.Administrator)) {
      await sendError(interaction, 'Protected Role', 'Cannot configure roles with **Administrator** permission.');
      return;
    }
    if (role.position >= guild.members.me.roles.highest.position) {
      await sendError(interaction, 'Role Hierarchy', `I cannot manage **${role.name}** because it is above or equal to my highest role.`);
      return;
    }

    if (sub === 'autorole') {
      const action = interaction.options.getString('action', true);
      const op = action === 'add'
        ? { $addToSet: { autoRoles: role.id } }
        : { $pull: { autoRoles: role.id } };

      await GuildSettings.findOneAndUpdate({ guildId: guild.id }, op, { upsert: true });
      await sendSuccess(interaction, 'Auto-Role Updated', `${action === 'add' ? 'Added' : 'Removed'} <@&${role.id}> ${action === 'add' ? 'to' : 'from'} join auto-roles.`, { ephemeral: true });
      return;
    }

    const label = interaction.options.getString('label') ?? role.name;
    const embed = baseEmbed(COLORS.LAVENDER)
      .setTitle('🎭 Self-Assignable Role')
      .setDescription(`Click the button below to toggle the <@&${role.id}> role.`);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`role_toggle_${role.id}`)
        .setLabel(label)
        .setStyle(ButtonStyle.Primary)
    );

    await safeReply(interaction, { embeds: [embed], components: [row] });
  },
};
