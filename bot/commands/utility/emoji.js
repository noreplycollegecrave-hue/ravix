// ============================================================
// RAVIX — /emoji (Smart Emoji Management & Approved Upload)
// ============================================================

import path from 'node:path';
import { ActionRowBuilder, AttachmentBuilder, PermissionsBitField, SlashCommandBuilder } from 'discord.js';
import { EMOJI_ASSET_METADATA, findAssetMetadata } from '../../emoji/registry/emojiMetadata.js';
import { getGuildEmojiCapacity, validateAssetPath } from '../../emoji/manager/emojiValidator.js';
import { uploadGuildEmoji } from '../../emoji/manager/emojiUploader.js';
import { emojiService } from '../../emoji/services/emojiService.js';
import { dangerButton, successButton } from '../../ui/components/buttons.js';
import { checkInteractionOwnership } from '../../ui/security/interactionGuards.js';
import { baseEmbed, BRAND_DIVIDER, errorEmbed, successEmbed, withBrandAuthor } from '../../utils/embeds.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.Administrator],
  data: new SlashCommandBuilder()
    .setName('emoji')
    .setDescription('Manage RAVIX smart animated emojis (Admin only)')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addSubcommand((sub) => sub.setName('list').setDescription('List all RAVIX registered emojis and upload status'))
    .addSubcommand((sub) => sub.setName('status').setDescription('Show guild emoji capacity and sync status'))
    .addSubcommand((sub) => sub.setName('missing').setDescription('List RAVIX animated GIFs not yet uploaded to this server'))
    .addSubcommand((sub) => sub.setName('sync').setDescription('Sync existing server emojis into RAVIX registry'))
    .addSubcommand((sub) =>
      sub
        .setName('preview')
        .setDescription('Preview a generated animated emoji and optionally approve upload')
        .addStringOption((opt) =>
          opt.setName('name').setDescription('RAVIX emoji asset name or key').setRequired(true).setAutocomplete(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('upload')
        .setDescription('Review and approve uploading a generated animated emoji')
        .addStringOption((opt) =>
          opt.setName('name').setDescription('RAVIX emoji asset name or key').setRequired(true).setAutocomplete(true)
        )
    ),

  async autocomplete(interaction) {
    const focused = String(interaction.options.getFocused() || '').toLowerCase();
    const matches = EMOJI_ASSET_METADATA.filter(
      (m) => m.name.toLowerCase().includes(focused) || m.key.toLowerCase().includes(focused)
    )
      .slice(0, 25)
      .map((m) => ({ name: `${m.name} (${m.key})`, value: m.name }));
    await interaction.respond(matches).catch(() => {});
  },

  async execute(interaction) {
    if (!interaction.guild) {
      return safeReply(interaction, { embeds: [errorEmbed('Server Only', 'Use this command inside a Discord server.')] }, { ephemeral: true });
    }
    if (!interaction.memberPermissions?.has?.(PermissionsBitField.Flags.Administrator)) {
      return safeReply(interaction, { embeds: [errorEmbed('Admin Only', 'Only server administrators can manage RAVIX emojis.')] }, { ephemeral: true });
    }

    const sub = interaction.options.getSubcommand();
    const guild = interaction.guild;

    await interaction.deferReply({ ephemeral: true });

    if (sub === 'list') {
      const fetched = await guild.emojis.fetch();
      const byName = new Map([...fetched.values()].map((e) => [e.name.toLowerCase(), e]));
      const lines = EMOJI_ASSET_METADATA.map((m) => {
        const live = byName.get(m.name.toLowerCase());
        if (live) {
          const fmt = live.animated ? `<a:${live.name}:${live.id}>` : `<:${live.name}:${live.id}>`;
          return `${fmt} \`${m.name}\` • \`${live.id}\` • ${live.animated ? 'Animated' : 'Static'} • ✅`;
        }
        return `${m.fallback} \`${m.name}\` • *not uploaded* • ⏳`;
      });
      const chunks = [];
      let cur = '';
      for (const line of lines) {
        if ((cur + '\n' + line).length > 3800) {
          chunks.push(cur);
          cur = line;
        } else {
          cur = cur ? `${cur}\n${line}` : line;
        }
      }
      if (cur) chunks.push(cur);
      const uploadedCount = EMOJI_ASSET_METADATA.filter((m) => byName.has(m.name.toLowerCase())).length;
      const embed = withBrandAuthor(baseEmbed(COLORS.PRIMARY), 'RAVIX • EMOJI LIST')
        .setTitle(`🎨 RAVIX Emoji Registry (${uploadedCount}/${EMOJI_ASSET_METADATA.length} live)`)
        .setDescription(`${BRAND_DIVIDER}\n${chunks[0] || 'No emojis registered.'}`);
      return interaction.editReply({ embeds: [embed] });
    }

    if (sub === 'status') {
      const fetched = await guild.emojis.fetch();
      const cap = getGuildEmojiCapacity(guild, [...fetched.values()]);
      const missing = await emojiService.findMissing(guild);

      const embed = withBrandAuthor(baseEmbed(COLORS.CYAN), 'RAVIX • EMOJI STATUS')
        .setTitle('🎨 Smart Emoji Status')
        .setDescription(`${BRAND_DIVIDER}\nBoost Tier: **Tier ${guild.premiumTier ?? 0}**`)
        .addFields(
          { name: 'Static Slots', value: `\`${cap.staticUsed} / ${cap.limit}\``, inline: true },
          { name: 'Animated Slots', value: `\`${cap.animatedUsed} / ${cap.limit}\``, inline: true },
          { name: 'RAVIX Pack', value: `\`${EMOJI_ASSET_METADATA.length - missing.length}/${EMOJI_ASSET_METADATA.length} uploaded\``, inline: true }
        );
      return interaction.editReply({ embeds: [embed] });
    }

    if (sub === 'missing') {
      const missing = await emojiService.findMissing(guild);
      if (missing.length === 0) {
        return interaction.editReply({
          embeds: [successEmbed('All Synced', `All ${EMOJI_ASSET_METADATA.length} generated RAVIX animated emojis are already uploaded to this server!`)],
        });
      }
      const lines = missing.map((m) => `• \`${m.name}\` *(key: \`${m.key}\`)* — fallback: ${m.fallback}`);
      return interaction.editReply({
        embeds: [
          withBrandAuthor(baseEmbed(COLORS.WARNING), 'RAVIX • MISSING EMOJIS')
            .setTitle(`🧩 Missing RAVIX Emojis (${missing.length})`)
            .setDescription(`Use \`/emoji upload name:<asset>\` to preview & approve upload.\n${BRAND_DIVIDER}\n${lines.join('\n').slice(0, 3600)}`),
        ],
      });
    }

    if (sub === 'sync') {
      const result = await emojiService.sync(guild);
      return interaction.editReply({
        embeds: [
          successEmbed(
            'Emojis Synchronized',
            `Synced **${result.syncedCount}** custom emoji(s) from **${guild.name}** into MongoDB.`
          ),
        ],
      });
    }

    // preview or upload (administrator approval workflow)
    const name = interaction.options.getString('name', true);
    const meta = findAssetMetadata(name);
    if (!meta) {
      return interaction.editReply({ embeds: [errorEmbed('Unknown Asset', `Asset \`${name}\` not found in registry.`)] });
    }

    const check = validateAssetPath(meta.file);
    if (!check.valid) {
      return interaction.editReply({ embeds: [errorEmbed('Invalid Asset', check.reason)] });
    }

    const fileName = path.basename(check.resolvedPath);
    const attachment = new AttachmentBuilder(check.resolvedPath, { name: fileName });
    const sizeKb = (check.sizeBytes / 1024).toFixed(1);

    const previewEmbed = withBrandAuthor(baseEmbed(COLORS.PRIMARY), 'RAVIX • EMOJI APPROVAL')
      .setTitle(`✨ Ready for Review: ${meta.name}`)
      .setDescription(`Review this animated emoji before uploading to **${guild.name}**.\n${BRAND_DIVIDER}`)
      .setImage(`attachment://${fileName}`)
      .addFields(
        { name: 'Registry Key', value: `\`${meta.key}\``, inline: true },
        { name: 'Type', value: check.animated ? '`Animated GIF`' : '`Static`', inline: true },
        { name: 'File Size', value: `\`${sizeKb} KB / 256 KB\``, inline: true }
      );

    const approveId = `ravix:emoji:approve:${interaction.id}`;
    const cancelId = `ravix:emoji:cancel:${interaction.id}`;
    const row = new ActionRowBuilder().addComponents(
      successButton({ customId: approveId, label: 'Approve & Upload', emoji: '✅' }),
      dangerButton({ customId: cancelId, label: 'Cancel', emoji: '✖' })
    );

    const msg = await interaction.editReply({ embeds: [previewEmbed], files: [attachment], components: [row] });
    if (!msg || typeof msg.createMessageComponentCollector !== 'function') return;

    const collector = msg.createMessageComponentCollector({
      filter: (i) => i.customId === approveId || i.customId === cancelId,
      time: 60_000,
    });

    collector.on('collect', async (btn) => {
      const own = checkInteractionOwnership(btn, interaction.user.id);
      if (!own.allowed) {
        return btn.reply({ content: own.reason, ephemeral: true }).catch(() => {});
      }
      if (btn.customId === cancelId) {
        collector.stop('cancelled');
        return btn.update({
          embeds: [baseEmbed(COLORS.WARNING).setTitle('Upload Cancelled').setDescription(`Cancelled upload for \`${meta.name}\`.`)],
          components: [],
          attachments: [],
        }).catch(() => {});
      }

      collector.stop('approved');
      await btn.deferUpdate().catch(() => {});
      const uploadRes = await uploadGuildEmoji({
        guild,
        name: meta.name,
        assetPath: meta.file,
        registryKey: meta.key,
      });

      if (!uploadRes.ok) {
        return interaction.editReply({
          embeds: [errorEmbed('Upload Failed', uploadRes.reason)],
          components: [],
        }).catch(() => {});
      }

      return interaction.editReply({
        embeds: [
          successEmbed(
            uploadRes.alreadyExists ? 'Already Uploaded' : 'Emoji Uploaded!',
            `${uploadRes.formatted} **${meta.name}**\nFormat: \`${uploadRes.formatted}\`\nID: \`${uploadRes.emoji.id}\``
          ),
        ],
        components: [],
      }).catch(() => {});
    });

    collector.on('end', (_collected, reason) => {
      if (reason === 'time') {
        msg.edit({ components: [] }).catch(() => {});
      }
    });
  },
};
