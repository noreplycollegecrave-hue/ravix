// ============================================================
// RAVIX — /prefix Command (view, set, reset)
// ============================================================

import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import {
  DEFAULT_PREFIX,
  MAX_PREFIX_LENGTH,
  canManagePrefix,
  getGuildPrefix,
  setGuildPrefix,
  resetGuildPrefix,
} from '../../services/prefixService.js';
import { recordAuditLog } from '../../services/logging/auditLogService.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeReply, sendError, sendSuccess } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 3,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('prefix')
    .setDescription('View or configure this server\'s custom RAVIX command prefix')
    .addSubcommand((sub) => sub.setName('view').setDescription('View the current server prefix'))
    .addSubcommand((sub) =>
      sub
        .setName('set')
        .setDescription('Change the server prefix (Server Owner or Administrator)')
        .addStringOption((opt) =>
          opt
            .setName('prefix')
            .setDescription(`New prefix (1-${MAX_PREFIX_LENGTH} chars, no spaces or mentions)`)
            .setRequired(true)
            .setMaxLength(MAX_PREFIX_LENGTH)
        )
    )
    .addSubcommand((sub) =>
      sub.setName('reset').setDescription(`Reset the server prefix back to default (${DEFAULT_PREFIX})`)
    ),

  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild) {
      await sendError(interaction, 'Server Only', 'This command can only be used inside a Discord server.');
      return;
    }

    const sub = interaction.options.getSubcommand(false) ?? 'view';

    if (sub === 'view') {
      const current = await getGuildPrefix(guild.id);
      const embed = baseEmbed(COLORS.INFO)
        .setTitle(`⚙️ Server Prefix — ${guild.name}`)
        .setDescription(
          `**Current prefix:** \`${current}\`\n\n` +
            `**Usage examples:**\n` +
            `\`${current}help\`\n` +
            `\`${current}ping\`\n` +
            `\`${current}profile\`\n\n` +
            `*Change with \`/prefix set\` or reset with \`/prefix reset\` (Owner / Administrator only).*`
        );
      await safeReply(interaction, { embeds: [embed] });
      return;
    }

    // Strict runtime authorization: guild owner or Administrator ONLY
    const auth = canManagePrefix({
      guild,
      member: interaction.member,
      userId: interaction.user?.id,
    });

    if (!auth.allowed) {
      await sendError(interaction, 'Unauthorized', auth.reason);
      return;
    }

    if (sub === 'set') {
      const candidate = interaction.options.getString('prefix', true);
      const previous = await getGuildPrefix(guild.id);

      try {
        const updated = await setGuildPrefix(guild.id, candidate);
        await recordAuditLog({
          guild,
          guildId: guild.id,
          type: 'bot_command',
          userId: interaction.user.id,
          username: interaction.user.username,
          channelId: interaction.channelId,
          title: '⚙️ Prefix Updated',
          description: `Server prefix changed from \`${previous}\` to \`${updated}\`.`,
          color: COLORS.CYAN,
          metadata: { action: 'prefix_set', previous, next: updated },
        });

        await sendSuccess(
          interaction,
          'Prefix Updated',
          `Server prefix has been updated to \`${updated}\`.\n\n**Try it:** \`${updated}help\`, \`${updated}ping\`, \`${updated}profile\``
        );
      } catch (err) {
        await sendError(
          interaction,
          err.isValidationError ? 'Invalid Prefix' : 'Database Error',
          err.isValidationError ? err.message : 'Failed to update prefix. Please try again.'
        );
      }
      return;
    }

    // sub === 'reset'
    const previous = await getGuildPrefix(guild.id);
    try {
      const updated = await resetGuildPrefix(guild.id);
      await recordAuditLog({
        guild,
        guildId: guild.id,
        type: 'bot_command',
        userId: interaction.user.id,
        username: interaction.user.username,
        channelId: interaction.channelId,
        title: '⚙️ Prefix Reset',
        description: `Server prefix reset from \`${previous}\` to default \`${updated}\`.`,
        color: COLORS.LAVENDER,
        metadata: { action: 'prefix_reset', previous, next: updated },
      });

      await sendSuccess(
        interaction,
        'Prefix Reset',
        `Server prefix has been restored to default \`${updated}\`.`
      );
    } catch {
      await sendError(interaction, 'Database Error', 'Failed to reset prefix. Please try again.');
    }
  },
};
