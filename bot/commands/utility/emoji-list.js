// ============================================================
// RAVIX — /emoji-list (Temporary Admin Emoji Inspector)
// ============================================================

import { PermissionsBitField, SlashCommandBuilder } from 'discord.js';
import { baseEmbed, BRAND_DIVIDER, errorEmbed, withBrandAuthor } from '../../utils/embeds.js';
import { buildPaginationRow } from '../../ui/components/pagination.js';
import { checkInteractionOwnership } from '../../ui/security/interactionGuards.js';
import { truncateText } from '../../ui/utils/limits.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

const PAGE_SIZE = 10;

export function formatEmojiLine(emoji) {
  const animated = Boolean(emoji.animated);
  const available = emoji.available !== false;
  const format = animated
    ? `<a:${emoji.name}:${emoji.id}>`
    : `<:${emoji.name}:${emoji.id}>`;
  const preview = available ? format : '🚫';

  return (
    `${preview} **${emoji.name}** (\`${emoji.id}\`)\n` +
    `└ Format: \`${format}\` • Animated: **${animated ? 'Yes' : 'No'}** • Available: **${available ? 'Yes' : 'No'}**`
  );
}

function buildEmojiPageEmbed(guild, emojis, page, totalPages) {
  const start = (page - 1) * PAGE_SIZE;
  const slice = emojis.slice(start, start + PAGE_SIZE);
  const description = truncateText(
    `${BRAND_DIVIDER}\n${slice.map(formatEmojiLine).join('\n\n')}`,
    4096
  );

  return withBrandAuthor(
    baseEmbed(COLORS.CYAN),
    `RAVIX • EMOJI LIST (${guild.name.toUpperCase()})`,
    guild.iconURL?.({ size: 64 }) ?? null
  )
    .setTitle(`😀 Custom Server Emojis (${emojis.length})`)
    .setDescription(description);
}

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.Administrator],
  data: new SlashCommandBuilder()
    .setName('emoji-list')
    .setDescription('List all custom server emojis with IDs and copy-paste formats (Admin only)')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator),

  async execute(interaction) {
    const guild = interaction.guild;
    if (!guild) {
      return safeReply(
        interaction,
        { embeds: [errorEmbed('Server Only', 'This command can only be used inside a server.')] },
        { ephemeral: true }
      );
    }

    // Runtime Administrator guard (never rely solely on defaultMemberPermissions)
    if (!interaction.memberPermissions?.has?.(PermissionsBitField.Flags.Administrator)) {
      return safeReply(
        interaction,
        { embeds: [errorEmbed('Admin Only', 'Only server administrators can use `/emoji-list`.')] },
        { ephemeral: true }
      );
    }

    await interaction.deferReply({ ephemeral: true });

    let fetched;
    try {
      fetched = await guild.emojis.fetch();
    } catch (err) {
      return interaction.editReply({
        embeds: [
          errorEmbed(
            'Unable to Fetch Emojis',
            `Could not read server emojis: ${err.message || 'Check bot permissions.'}`
          ),
        ],
      });
    }

    const emojis = [...fetched.values()].sort((a, b) => a.name.localeCompare(b.name));
    if (emojis.length === 0) {
      return interaction.editReply({
        embeds: [
          withBrandAuthor(baseEmbed(COLORS.WARNING), 'RAVIX • EMOJI LIST')
            .setTitle('😀 Custom Server Emojis (0)')
            .setDescription('This server does not have any custom emojis yet.'),
        ],
      });
    }

    const totalPages = Math.max(1, Math.ceil(emojis.length / PAGE_SIZE));
    let currentPage = 1;
    const sessionId = interaction.id;

    const msg = await interaction.editReply({
      embeds: [buildEmojiPageEmbed(guild, emojis, currentPage, totalPages)],
      components: totalPages > 1 ? [buildPaginationRow({ scope: 'emojilist', sessionId, page: currentPage, totalPages })] : [],
    });

    if (totalPages <= 1 || !msg || typeof msg.createMessageComponentCollector !== 'function') {
      return;
    }

    const collector = msg.createMessageComponentCollector({
      filter: (i) => i.customId.startsWith('ravix:emojilist:') && i.customId.endsWith(`:${sessionId}`),
      time: 120_000,
    });

    collector.on('collect', async (btn) => {
      const ownership = checkInteractionOwnership(btn, interaction.user.id);
      if (!ownership.allowed) {
        return btn.reply({ content: ownership.reason, ephemeral: true }).catch(() => {});
      }

      if (btn.customId.includes(':first:')) currentPage = 1;
      else if (btn.customId.includes(':prev:')) currentPage = Math.max(1, currentPage - 1);
      else if (btn.customId.includes(':next:')) currentPage = Math.min(totalPages, currentPage + 1);
      else if (btn.customId.includes(':last:')) currentPage = totalPages;

      await btn.update({
        embeds: [buildEmojiPageEmbed(guild, emojis, currentPage, totalPages)],
        components: [buildPaginationRow({ scope: 'emojilist', sessionId, page: currentPage, totalPages })],
      }).catch(() => {});
    });

    collector.on('end', () => {
      msg.edit({
        components: [buildPaginationRow({ scope: 'emojilist', sessionId, page: currentPage, totalPages, disabled: true })],
      }).catch(() => {});
    });
  },
};
