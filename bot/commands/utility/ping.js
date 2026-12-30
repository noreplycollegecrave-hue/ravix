// ============================================================
// RAVIX — /ping (Animated + Live Interactive Refresh)
// ============================================================

import { ActionRowBuilder, ButtonStyle, SlashCommandBuilder } from 'discord.js';
import { getBotStatus } from '../../core/client.js';
import { BAR_FRAMES, buildResponsiveBar } from '../../utils/animate.js';
import { actionButton, DASHBOARD_URL, linkButton } from '../../utils/buttons.js';
import { baseEmbed, BOT_CREATOR_SERVER, BRAND_DIVIDER, withBrandAuthor, withCreatorCredit } from '../../utils/embeds.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { EMOJIS } from '../../../shared/constants/emojis.js';
import { safeReply } from '../../utils/response.js';

function getPingBadge(ms) {
  if (ms === null || ms === undefined) return { label: 'Warming up…', color: COLORS.WARNING, dot: EMOJIS.MODERATE, score: 50 };
  if (ms <= 150) return { label: 'Optimal', color: COLORS.SUCCESS, dot: EMOJIS.ONLINE, score: 100 };
  if (ms <= 300) return { label: 'Moderate', color: COLORS.WARNING, dot: EMOJIS.MODERATE, score: 65 };
  return { label: 'High', color: COLORS.ERROR, dot: EMOJIS.HIGH, score: 30 };
}

function buildPongEmbed(client, apiLatency) {
  const status = getBotStatus(client);
  const wsPing = status.bot.pingMs;
  const badge = getPingBadge(wsPing);
  const wsDisplay = wsPing !== null ? `${wsPing}ms` : 'Warming up…';

  return withCreatorCredit(
    withBrandAuthor(
      baseEmbed(badge.color),
      'RAVIX • NETWORK STATUS',
      client?.user?.displayAvatarURL?.({ size: 64 }) ?? null
    )
      .setTitle(`${EMOJIS.PING} Pong!`)
      .setDescription(
        `${badge.dot} Connection: **${badge.label}**\n` +
          `\`${buildResponsiveBar(badge.score)}\` Signal **${badge.score}%**\n${BRAND_DIVIDER}`
      )
      .addFields(
        { name: `${EMOJIS.SIGNAL} Gateway Ping`, value: `\`${wsDisplay}\``, inline: true },
        { name: `${EMOJIS.BOLT} API Round-Trip`, value: `\`${apiLatency}ms\``, inline: true },
        {
          name: `${EMOJIS.HEART_GREEN} Status`,
          value: status.bot.connected ? '`Online`' : `\`${status.bot.gatewayState}\``,
          inline: true,
        }
      )
  );
}

function buildRefreshRow(disabled = false) {
  return new ActionRowBuilder().addComponents(
    actionButton({
      customId: 'ping_refresh',
      label: 'Re-Ping',
      style: ButtonStyle.Primary,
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
    .setName('ping')
    .setDescription('Check RAVIX gateway and API response latency'),

  async execute(interaction, client) {
    const start = Date.now();
    const msg = await safeReply(interaction, {
      embeds: [
        withBrandAuthor(baseEmbed(COLORS.LAVENDER), 'RAVIX • NETWORK')
          .setTitle('🏓 Pinging…')
          .setDescription(`\`${BAR_FRAMES[1]}\` Measuring gateway & API latency…`),
      ],
    });
    const apiLatency = Date.now() - start;

    if (typeof interaction.editReply === 'function') {
      await interaction.editReply({
        embeds: [buildPongEmbed(client, apiLatency)],
        components: [buildRefreshRow(false)],
      });

      const targetMsg = msg && typeof msg.createMessageComponentCollector === 'function' ? msg : null;
      if (targetMsg) {
        const collector = targetMsg.createMessageComponentCollector({
          filter: (i) => i.customId === 'ping_refresh',
          time: 60_000,
        });

        collector.on('collect', async (btn) => {
          const t0 = Date.now();
          await btn.update({
            embeds: [
              withBrandAuthor(baseEmbed(COLORS.CYAN), 'RAVIX • NETWORK')
                .setTitle('🏓 Re-Pinging…')
                .setDescription(`\`${BAR_FRAMES[2]}\` Checking fresh latency…`),
            ],
            components: [buildRefreshRow(true)],
          }).catch(() => {});
          const refreshedLatency = Date.now() - t0;
          await btn.editReply({
            embeds: [buildPongEmbed(client, refreshedLatency)],
            components: [buildRefreshRow(false)],
          }).catch(() => {});
        });

        collector.on('end', () => {
          targetMsg.edit({ components: [buildRefreshRow(true)] }).catch(() => {});
        });
      }
    } else {
      await safeReply(interaction, { embeds: [buildPongEmbed(client, apiLatency)] });
    }
  },
};
