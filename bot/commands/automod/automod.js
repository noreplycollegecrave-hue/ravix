import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import AutomodConfig from '../../../database/models/AutomodConfig.js';
import { baseEmbed } from '../../utils/embeds.js';
import { sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageGuild],
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure RAVIX AutoMod')
    .addSubcommand((sub) => sub.setName('enable').setDescription('Enable AutoMod in this server'))
    .addSubcommand((sub) => sub.setName('disable').setDescription('Disable AutoMod in this server'))
    .addSubcommand((sub) => sub.setName('status').setDescription('View current AutoMod configuration')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (sub === 'enable' || sub === 'disable') {
      const enabled = sub === 'enable';
      await AutomodConfig.findOneAndUpdate(
        { guildId },
        { $set: { enabled } },
        { upsert: true, new: true }
      );
      await sendSuccess(interaction, 'AutoMod Updated', `AutoMod is now **${enabled ? 'enabled' : 'disabled'}**.`, { ephemeral: true });
      return;
    }

    const cfg = await AutomodConfig.findOne({ guildId }).lean();
    const flag = (v) => (v ? '✅ On' : '❌ Off');
    const embed = baseEmbed(COLORS.INFO)
      .setTitle(`🛡️ AutoMod Status — ${interaction.guild.name}`)
      .addFields(
        { name: 'Master Switch', value: flag(cfg?.enabled), inline: true },
        { name: 'Anti-Spam', value: flag(cfg?.antiSpam?.enabled), inline: true },
        { name: 'Link Filter', value: flag(cfg?.linkFilter?.enabled), inline: true },
        { name: 'Word Filter', value: `${flag(cfg?.wordFilter?.enabled)} (${cfg?.wordFilter?.words?.length ?? 0} words)`, inline: true },
        { name: 'Caps Filter', value: flag(cfg?.capsFilter?.enabled), inline: true },
        { name: 'Mention Filter', value: flag(cfg?.mentionFilter?.enabled), inline: true },
        { name: 'Anti-Raid', value: flag(cfg?.antiRaid?.enabled), inline: true }
      );

    await safeReply(interaction, { embeds: [embed] }, { ephemeral: true });
  },
};
