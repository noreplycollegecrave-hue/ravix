import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import AutomodConfig from '../../../database/models/AutomodConfig.js';
import { sendSuccess } from '../../utils/response.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageGuild],
  data: new SlashCommandBuilder()
    .setName('filters')
    .setDescription('Configure individual AutoMod filters')
    .addSubcommand((sub) =>
      sub
        .setName('word')
        .setDescription('Add or remove a blocked word')
        .addStringOption((opt) =>
          opt.setName('action').setDescription('Add or remove').setRequired(true).addChoices({ name: 'Add', value: 'add' }, { name: 'Remove', value: 'remove' })
        )
        .addStringOption((opt) => opt.setName('word').setDescription('Word to block/unblock').setRequired(true).setMaxLength(100))
    )
    .addSubcommand((sub) =>
      sub
        .setName('caps')
        .setDescription('Toggle excessive caps filter')
        .addBooleanOption((opt) => opt.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName('links')
        .setDescription('Toggle link & invite filter')
        .addBooleanOption((opt) => opt.setName('enabled').setDescription('Enable or disable').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'word') {
      const action = interaction.options.getString('action', true);
      const word = interaction.options.getString('word', true).toLowerCase().trim();
      const op = action === 'add'
        ? { $addToSet: { 'wordFilter.words': word }, $set: { 'wordFilter.enabled': true } }
        : { $pull: { 'wordFilter.words': word } };

      await AutomodConfig.findOneAndUpdate({ guildId }, op, { upsert: true, new: true });
      await sendSuccess(
        interaction,
        'Word Filter Updated',
        `${action === 'add' ? 'Added' : 'Removed'} \`${word}\` ${action === 'add' ? 'to' : 'from'} blocked words.`,
        { ephemeral: true }
      );
      return;
    }

    if (sub === 'caps') {
      const enabled = interaction.options.getBoolean('enabled', true);
      await AutomodConfig.findOneAndUpdate({ guildId }, { $set: { 'capsFilter.enabled': enabled } }, { upsert: true });
      await sendSuccess(interaction, 'Caps Filter Updated', `Caps filter is now **${enabled ? 'enabled' : 'disabled'}**.`, { ephemeral: true });
      return;
    }

    if (sub === 'links') {
      const enabled = interaction.options.getBoolean('enabled', true);
      await AutomodConfig.findOneAndUpdate({ guildId }, { $set: { 'linkFilter.enabled': enabled } }, { upsert: true });
      await sendSuccess(interaction, 'Link Filter Updated', `Link filter is now **${enabled ? 'enabled' : 'disabled'}**.`, { ephemeral: true });
    }
  },
};
