import { SlashCommandBuilder } from 'discord.js';
import Clan from '../../../database/models/Clan.js';
import { baseEmbed } from '../../utils/embeds.js';
import { sendError, sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('clan')
    .setDescription('Create and manage RAVIX Arena clans')
    .addSubcommand((sub) =>
      sub.setName('create').setDescription('Create a new clan')
        .addStringOption((opt) => opt.setName('name').setDescription('Clan name').setRequired(true).setMaxLength(40))
        .addStringOption((opt) => opt.setName('tag').setDescription('Clan tag (2-6 chars)').setRequired(true).setMinLength(2).setMaxLength(6))
    )
    .addSubcommand((sub) => sub.setName('info').setDescription('View your current clan'))
    .addSubcommand((sub) => sub.setName('leave').setDescription('Leave your current clan'))
    .addSubcommand((sub) => sub.setName('leaderboard').setDescription('Top clans by Clan XP')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, user } = interaction;

    if (sub === 'create') {
      const existing = await Clan.findOne({ guildId: guild.id, members: user.id, isActive: true }).lean();
      if (existing) {
        await sendError(interaction, 'Already in a Clan', `You already belong to **${existing.name}**.`);
        return;
      }

      const name = interaction.options.getString('name', true).trim();
      const tag = interaction.options.getString('tag', true).trim().toUpperCase();

      try {
        const clan = await Clan.create({
          guildId: guild.id,
          name,
          tag,
          ownerId: user.id,
          members: [user.id],
        });
        await sendSuccess(interaction, 'Clan Created!', `Created **[${clan.tag}] ${clan.name}**.`);
      } catch (err) {
        await sendError(interaction, 'Clan Creation Failed', err.code === 11000 ? 'Clan name or tag is already taken.' : err.message);
      }
      return;
    }

    if (sub === 'info') {
      const clan = await Clan.findOne({ guildId: guild.id, members: user.id, isActive: true }).lean();
      if (!clan) {
        await sendError(interaction, 'No Clan', 'You are not in a clan yet. Create one with `/clan create`.');
        return;
      }

      await safeReply(interaction, {
        embeds: [
          baseEmbed(COLORS.LAVENDER)
            .setTitle(`🛡️ [${clan.tag}] ${clan.name}`)
            .addFields(
              { name: '👑 Owner', value: `<@${clan.ownerId}>`, inline: true },
              { name: '👥 Members', value: `\`${clan.members.length}/${clan.maxMembers}\``, inline: true },
              { name: '✨ Clan XP', value: `\`${clan.xp.toLocaleString()}\``, inline: true }
            ),
        ],
      });
      return;
    }

    if (sub === 'leave') {
      const clan = await Clan.findOne({ guildId: guild.id, members: user.id, isActive: true });
      if (!clan) {
        await sendError(interaction, 'No Clan', 'You are not in a clan.');
        return;
      }
      if (clan.ownerId === user.id) {
        await sendError(interaction, 'Clan Owner', 'Transfer ownership before leaving your clan.');
        return;
      }
      clan.members = clan.members.filter((m) => m !== user.id);
      await clan.save();
      await sendSuccess(interaction, 'Left Clan', `You left **${clan.name}**.`);
      return;
    }

    const top = await Clan.find({ guildId: guild.id, isActive: true }).sort({ xp: -1 }).limit(10).lean();
    const desc =
      top.length > 0
        ? top.map((c, i) => `**${i + 1}.** **[${c.tag}] ${c.name}** — \`${c.xp.toLocaleString()} XP\` (${c.members.length} members)`).join('\n')
        : 'No clans created yet.';

    await safeReply(interaction, {
      embeds: [baseEmbed(COLORS.PRIMARY).setTitle(`🛡️ Clan Leaderboard — ${guild.name}`).setDescription(desc)],
    });
  },
};
