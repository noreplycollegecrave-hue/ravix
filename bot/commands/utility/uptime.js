// ============================================================
// RAVIX — /uptime (Animated + Live Interactive Refresh)
// ============================================================

import { ActionRowBuilder, ButtonStyle, SlashCommandBuilder } from 'discord.js';
import { getBotStatus } from '../../core/client.js';
import { BAR_FRAMES, buildResponsiveBar, playEmbedAnimation } from '../../utils/animate.js';
import { actionButton, DASHBOARD_URL, linkButton } from '../../utils/buttons.js';
import { baseEmbed, BOT_CREATOR_SERVER, BRAND_DIVIDER, withBrandAuthor, withCreatorCredit } from '../../utils/embeds.js';
import { discordTimestamp, formatDuration } from '../../utils/formatters.js';
import { safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { EMOJIS } from '../../../shared/constants/emojis.js';

function buildUptimeEmbed(client) {
  const status = getBotStatus(client);
  const uptimeMs = status.bot.uptimeMs ?? Math.floor(process.uptime() * 1000);
  const startedAtMs = Date.now() - uptimeMs;
  const pingMs = status.bot.pingMs;
  const pingText = pingMs !== null ? `${pingMs}ms` : 'Warming up…';
  const memMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1);
  const heapPct = Math.round(
    (process.memoryUsage().heapUsed / Math.max(1, process.memoryUsage().heapTotal)) * 100
  );
  const avatarUrl = client?.user?.displayAvatarURL?.({ size: 64 }) ?? null;

  const healthDot = status.bot.connected ? EMOJIS.ONLINE : EMOJIS.MODERATE;
  const color = status.bot.connected ? COLORS.SUCCESS : COLORS.WARNING;

  return withCreatorCredit(
    withBrandAuthor(baseEmbed(color), 'RAVIX • UPTIME', avatarUrl)
      .setTitle(`${EMOJIS.CLOCK} Bot Uptime`)
      .setDescription(
        `${healthDot} Running smoothly for **${formatDuration(uptimeMs)}**\n` +
          `\`${buildResponsiveBar(heapPct)}\` Heap **${heapPct}%**\n${BRAND_DIVIDER}`
      )
      .addFields(
        { name: `${EMOJIS.ONLINE} Status`, value: status.bot.connected ? '`Online`' : `\`${status.bot.gatewayState}\``, inline: true },
        { name: `${EMOJIS.SIGNAL} Gateway Ping`, value: `\`${pingText}\``, inline: true },
        { name: `${EMOJIS.GLOBE} Servers`, value: `\`${status.bot.guildCount}\``, inline: true },
        { name: `${EMOJIS.TIMER} Started`, value: `${discordTimestamp(startedAtMs, 'R')}\n${discordTimestamp(startedAtMs, 'f')}`, inline: true },
        { name: `${EMOJIS.MEMORY} Memory (RSS)`, value: `\`${memMb} MB\``, inline: true }
      )
  );
}

function buildRefreshRow(disabled = false) {
  return new ActionRowBuilder().addComponents(
    actionButton({
      customId: 'uptime_refresh',
      label: 'Refresh',
      style: ButtonStyle.Success,
      emoji: EMOJIS.REFRESH,
      disabled,
    }),
    linkButton({ label: 'Dashboard', url: DASHBOARD_URL, emoji: EMOJIS.GLOBE }),
    linkButton({ label: "Owner's Server", url: BOT_CREATOR_SERVER, emoji: EMOJIS.FOX })
  );
}

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: false,
  data: new SlashCommandBuilder()
    .setName('uptime')
    .setDescription('Check how long RAVIX has been online'),

  async execute(interaction, client) {
    const avatarUrl = client?.user?.displayAvatarURL?.({ size: 64 }) ?? null;
    const isInteractive = typeof interaction.createMessageComponentCollector === 'function';

    const loadingFrame = withBrandAuthor(baseEmbed(COLORS.LAVENDER), 'RAVIX • SYNCING', avatarUrl)
      .setTitle('⏱️ Checking Bot Uptime…')
      .setDescription(`\`${BAR_FRAMES[0]}\` Reading live telemetry…`);

    const msg = await safeReply(interaction, { embeds: [loadingFrame] });

    // Play 1 quick intermediate pulse frame only when message editing is available (prefix or deferred)
    if (typeof interaction.editReply === 'function') {
      const midFrame = withBrandAuthor(baseEmbed(COLORS.CYAN), 'RAVIX • SYNCING', avatarUrl)
        .setTitle('⏱️ Checking Bot Uptime…')
        .setDescription(`\`${BAR_FRAMES[2]}\` Calculating uptime & memory…`);

      await playEmbedAnimation(interaction, [midFrame], 350);

      const row = buildRefreshRow(false);
      await interaction.editReply({ embeds: [buildUptimeEmbed(client)], components: [row] }).catch(() => {});

      const targetMsg = msg && typeof msg.createMessageComponentCollector === 'function' ? msg : null;
      if (targetMsg) {
        const collector = targetMsg.createMessageComponentCollector({
          filter: (i) => i.customId === 'uptime_refresh',
          time: 60_000,
        });

        collector.on('collect', async (btn) => {
          await btn.update({ embeds: [buildUptimeEmbed(client)], components: [buildRefreshRow(false)] }).catch(() => {});
        });

        collector.on('end', () => {
          targetMsg.edit({ components: [buildRefreshRow(true)] }).catch(() => {});
        });
      }
      return;
    }

    if (!isInteractive) {
      await safeReply(interaction, { embeds: [buildUptimeEmbed(client)] });
    }
  },
};
