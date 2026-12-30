// ============================================================
// RAVIX — /help
// ============================================================

import { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonStyle } from 'discord.js';
import { baseEmbed, BRAND_DIVIDER, errorEmbed, withBrandAuthor } from '../../utils/embeds.js';
import { actionButton, brandLinksRow } from '../../utils/buttons.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { EMOJIS } from '../../../shared/constants/emojis.js';
import { formatPermissionName } from '../../../shared/constants/permissions.js';
import { safeReply } from '../../utils/response.js';

const CATEGORIES = {
  utility: { emoji: EMOJIS.GEAR, label: 'Utility', description: 'Bot info, ping, prefix, server & user info', color: COLORS.LAVENDER },
  gaming: { emoji: EMOJIS.GAME, label: 'Gaming', description: 'Mini-games, XP, levels & leaderboards', color: COLORS.PRIMARY },
  arena: { emoji: EMOJIS.TROPHY, label: 'Arena', description: 'Tournaments, ranked Elo, clans & battle pass', color: COLORS.CYAN },
  economy: { emoji: EMOJIS.GEM, label: 'Economy', description: 'Coins, daily/weekly rewards, shop & trading', color: COLORS.PINK },
  moderation: { emoji: EMOJIS.SHIELD, label: 'Moderation', description: 'Ban, kick, warn, timeout, automod & lockdown', color: COLORS.WARNING },
  community: { emoji: EMOJIS.GLOBE, label: 'Community', description: 'Tickets, giveaways, polls, events & voice', color: COLORS.CYAN },
  ai: { emoji: EMOJIS.SPARKLES, label: 'AI Companion', description: 'Smart assistant, chat, settings & knowledge', color: COLORS.LAVENDER },
  owner: { emoji: EMOJIS.LOCK, label: 'Owner', description: 'Bot administration commands', color: COLORS.INFO },
};

const COMMAND_DETAILS = {
  utility: [
    '`/help` — Explore available commands',
    '`/ping` — Check WebSocket and API latency',
    '`/uptime` — Check how long RAVIX has been online',
    '`/prefix` — View or customize server prefix *(Admin/Owner)*',
    '`/botinfo` — View bot statistics and versions',
    '`/serverinfo` — View current server card *(Server only)*',
    '`/userinfo [user]` — View user and member details',
    '`/setup` — Configure channels & features *(Manage Server)*',
  ],
  gaming: [
    '`/games` — Browse all available games',
    '`/rps` — Rock Paper Scissors (PvE / PvP)',
    '`/tictactoe` — Interactive 3×3 TicTacToe',
    '`/quiz` — Quiz battle with categories',
    '`/guess` — Number guessing challenge',
    '`/dice` / `/coinflip` — Quick dice & coin games',
    '`/challenge` — Daily challenges & duels',
    '`/profile` / `/stats` — Player profile & stats',
    '`/achievements` / `/leaderboard` — Badges & top players',
  ],
  arena: [
    '`/tournament` — Create, join & manage tournaments',
    '`/ranked` — Competitive Elo tier & rankings',
    '`/clan` — Create and manage your clan',
    '`/battlepass` — Track seasonal battle pass rewards',
  ],
  economy: [
    '`/balance` — Check your wallet balance',
    '`/daily` / `/weekly` — Claim streak rewards',
    '`/work` — Earn coins by working',
    '`/pay` / `/transfer` — Send coins safely',
    '`/transactions` — View transaction history',
    '`/shop` / `/inventory` — Browse & manage items',
    '`/richest` — Server wealth leaderboard',
  ],
  moderation: [
    '`/ban` / `/unban` — Ban or unban members *(Ban Members)*',
    '`/kick` — Kick a member *(Kick Members)*',
    '`/timeout` / `/untimeout` — Manage timeouts *(Moderate Members)*',
    '`/warn` / `/warnings` — Persistent warnings *(Moderate Members)*',
    '`/clear` / `/purge` — Bulk clean messages *(Manage Messages)*',
    '`/lock` / `/unlock` — Lock channels *(Manage Channels)*',
    '`/slowmode` — Configure channel slowmode *(Manage Channels)*',
    '`/automod` / `/filters` / `/lockdown` — Automated protection',
  ],
  community: [
    '`/ticket` — Support ticket system',
    '`/giveaway` — Start & manage giveaways *(Manage Server)*',
    '`/poll` / `/suggest` — Polls & community suggestions',
    '`/event` — Schedule server events',
    '`/welcome` / `/goodbye` — Member greetings',
    '`/role` / `/serverlog` — Auto-roles & audit logs',
    '`/voiceconfig` / `/voiceinfo` — Temp voice rooms',
  ],
  ai: [
    '`/ai ask` — Ask RAVIX AI a question',
    '`/ai chat` — Conversational AI chat',
    '`/ai reset` — Clear your conversation memory',
    '`/ai settings` — Configure AI per server *(Admin)*',
    '`/ai help` — View AI usage & safety info',
  ],
  owner: [
    '`/reload <command>` — Reload a registered slash command *(Bot Owner)*',
  ],
};

export function buildCategoryEmbed(category) {
  const cat = CATEGORIES[category];
  const commands = COMMAND_DETAILS[category];
  if (!cat || !commands) return null;

  return withBrandAuthor(baseEmbed(cat.color), `RAVIX • ${cat.label.toUpperCase()}`)
    .setTitle(`${cat.emoji} ${cat.label} Commands`)
    .setDescription(`${cat.description}\n${BRAND_DIVIDER}\n${commands.join('\n')}`);
}

export function buildDynamicCommandSummary(client) {
  const commands = client?.commands;
  if (!commands || commands.size === 0) return null;

  const grouped = new Map();
  for (const cmd of commands.values()) {
    const cat = cmd.category || 'utility';
    if (!grouped.has(cat)) grouped.set(cat, []);
    const perms = Array.isArray(cmd.permissions) && cmd.permissions.length > 0
      ? ` *(${cmd.permissions.map(formatPermissionName).join(', ')})*`
      : cmd.ownerOnly
        ? ' *(Bot Owner)*'
        : '';
    grouped.get(cat).push(`\`/${cmd.data.name}\` — ${cmd.data.description}${perms}`);
  }
  return grouped;
}

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: false,
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Explore all RAVIX commands and categories')
    .addStringOption((opt) =>
      opt
        .setName('category')
        .setDescription('Jump to a specific command category')
        .setRequired(false)
        .addChoices(
          { name: '⚙️ Utility', value: 'utility' },
          { name: '🎮 Gaming', value: 'gaming' },
          { name: '🏆 Arena', value: 'arena' },
          { name: '💎 Economy', value: 'economy' },
          { name: '🛡️ Moderation', value: 'moderation' },
          { name: '🌐 Community', value: 'community' },
          { name: '✨ AI Companion', value: 'ai' },
          { name: '🔐 Owner', value: 'owner' }
        )
    ),

  async execute(interaction, client) {
    const category = interaction.options.getString('category');

    if (category) {
      const embed = buildCategoryEmbed(category);
      if (!embed) {
        await safeReply(
          interaction,
          { embeds: [errorEmbed('Unknown Category', `Category \`${category}\` does not exist.`)] },
          { ephemeral: true }
        );
        return;
      }
      await safeReply(interaction, { embeds: [embed] }, { ephemeral: true });
      return;
    }

    const totalCommands = client?.commands?.size ?? 0;
    const avatarUrl = client?.user?.displayAvatarURL?.({ size: 256 }) ?? null;
    const mainEmbed = withBrandAuthor(baseEmbed(COLORS.INFO), 'RAVIX • HELP CENTER', avatarUrl)
      .setTitle('🦊 Welcome to RAVIX')
      .setThumbnail(avatarUrl)
      .setDescription(
        `Your cute, futuristic **gaming & server management companion**.\n` +
          `Select a category below or run \`/help category:<name>\`.\n${BRAND_DIVIDER}\n` +
          `✦ **${totalCommands} slash commands** active`
      )
      .addFields(
        Object.values(CATEGORIES).map((cat) => ({
          name: `${cat.emoji} ${cat.label}`,
          value: cat.description,
          inline: true,
        }))
      );

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_category_select')
      .setPlaceholder('Select a category to explore commands...')
      .addOptions(
        Object.entries(CATEGORIES).map(([key, cat]) => ({
          label: cat.label,
          description: cat.description,
          value: key,
          emoji: cat.emoji,
        }))
      );

    const quickRow = new ActionRowBuilder().addComponents(
      actionButton({ customId: 'help_quick_gaming', label: 'Gaming', style: ButtonStyle.Primary, emoji: EMOJIS.GAME }),
      actionButton({ customId: 'help_quick_economy', label: 'Economy', style: ButtonStyle.Success, emoji: EMOJIS.GEM }),
      actionButton({ customId: 'help_quick_moderation', label: 'Moderation', style: ButtonStyle.Danger, emoji: EMOJIS.SHIELD }),
      actionButton({ customId: 'help_quick_utility', label: 'Utility', style: ButtonStyle.Secondary, emoji: EMOJIS.GEAR })
    );

    const row = new ActionRowBuilder().addComponents(selectMenu);
    const msg = await safeReply(
      interaction,
      { embeds: [mainEmbed], components: [row, quickRow, brandLinksRow()] },
      { ephemeral: true }
    );

    if (msg && typeof msg.createMessageComponentCollector === 'function') {
      const collector = msg.createMessageComponentCollector({
        filter: (i) => i.customId.startsWith('help_quick_'),
        time: 120_000,
      });
      collector.on('collect', async (btn) => {
        const catKey = btn.customId.replace('help_quick_', '');
        const catEmbed = buildCategoryEmbed(catKey);
        if (!catEmbed) return;
        await btn.update({ embeds: [catEmbed], components: [row, quickRow, brandLinksRow()] }).catch(() => {});
      });
    }
  },
};
