// ============================================================
// RAVIX — /help
// ============================================================

import { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder } from 'discord.js';
import { baseEmbed, errorEmbed } from '../../utils/embeds.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { formatPermissionName } from '../../../shared/constants/permissions.js';
import { safeReply } from '../../utils/response.js';

const CATEGORIES = {
  utility: { emoji: '⚙️', label: 'Utility', description: 'Bot info, latency, server & user info', color: COLORS.LAVENDER },
  gaming: { emoji: '🎮', label: 'Gaming', description: 'Games, XP, levels, leaderboards', color: COLORS.PRIMARY },
  economy: { emoji: '💰', label: 'Economy', description: 'Coins, daily rewards, shop', color: COLORS.PINK },
  moderation: { emoji: '🛡️', label: 'Moderation', description: 'Ban, kick, warn, timeout', color: COLORS.WARNING },
  community: { emoji: '🌐', label: 'Community', description: 'Tickets, giveaways, polls', color: COLORS.CYAN },
  owner: { emoji: '🔐', label: 'Owner', description: 'Bot administration commands', color: COLORS.INFO },
};

const COMMAND_DETAILS = {
  utility: [
    '`/help` — Explore available commands',
    '`/ping` — Check WebSocket and API latency',
    '`/botinfo` — View bot statistics and versions',
    '`/serverinfo` — View current server information *(Server only)*',
    '`/userinfo [user]` — View user and member details',
    '`/setup` — Configure channels & features *(Manage Server)*',
  ],
  gaming: [
    '`/rps` — Rock Paper Scissors',
    '`/tictactoe` — Play TicTacToe',
    '`/quiz` — Start a quiz battle',
    '`/guess` — Number guessing game',
    '`/dice` — Roll dice',
    '`/coinflip` — Flip a coin',
    '`/profile` — View player profile',
    '`/leaderboard` — Server leaderboard',
  ],
  economy: [
    '`/balance` — Check your balance',
    '`/daily` — Claim daily coins',
    '`/weekly` — Claim weekly coins',
    '`/work` — Earn coins by working',
    '`/transfer` — Send coins to a player',
    '`/shop` — Browse & buy items',
    '`/inventory` — View your items',
    '`/richest` — Economy leaderboard',
  ],
  moderation: [
    '`/ban` — Ban a member *(Ban Members)*',
    '`/kick` — Kick a member *(Kick Members)*',
    '`/timeout` — Timeout a member *(Moderate Members)*',
    '`/untimeout` — Remove timeout *(Moderate Members)*',
    '`/warn` — Warn a member *(Moderate Members)*',
    '`/warnings` — View warnings *(Moderate Members)*',
    '`/clear` — Bulk delete messages *(Manage Messages)*',
    '`/lock` / `/unlock` — Lock channels *(Manage Channels)*',
    '`/slowmode` — Set slowmode *(Manage Channels)*',
    '`/unban` — Unban a user *(Ban Members)*',
  ],
  community: [
    '`/ticket` — Support ticket system',
    '`/giveaway` — Start & manage giveaways *(Manage Server)*',
    '`/poll` — Create a poll',
    '`/suggest` — Submit a suggestion',
  ],
  owner: [
    '`/reload <command>` — Reload a registered slash command *(Bot Owner)*',
  ],
};

export function buildCategoryEmbed(category) {
  const cat = CATEGORIES[category];
  const commands = COMMAND_DETAILS[category];
  if (!cat || !commands) return null;

  return baseEmbed(cat.color)
    .setTitle(`${cat.emoji} ${cat.label} Commands`)
    .setDescription(commands.join('\n'));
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
          { name: '💰 Economy', value: 'economy' },
          { name: '🛡️ Moderation', value: 'moderation' },
          { name: '🌐 Community', value: 'community' },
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
    const mainEmbed = baseEmbed(COLORS.INFO)
      .setTitle('🦊 RAVIX Help Center')
      .setDescription(
        `Welcome to **RAVIX** — your futuristic gaming & server management bot!\n\n` +
          `Use the menu below to browse categories, or run \`/help category:<name>\` directly.\n\n` +
          `📊 **${totalCommands} command(s) loaded**`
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
      .setPlaceholder('Browse a command category...')
      .addOptions(
        Object.entries(CATEGORIES).map(([key, cat]) => ({
          label: cat.label,
          description: cat.description,
          value: key,
          emoji: cat.emoji,
        }))
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);
    await safeReply(interaction, { embeds: [mainEmbed], components: [row] }, { ephemeral: true });
  },
};
