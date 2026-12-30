// ============================================================
// RAVIX — /help (Minimal Premium Help Center)
// ============================================================

import {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
} from 'discord.js';
import {
  baseEmbed,
  BOT_CREATOR_ID,
  errorEmbed,
  withBrandAuthor,
} from '../../utils/embeds.js';
import {
  primaryButton,
  successButton,
  dangerButton,
  secondaryButton,
  brandLinksRow,
} from '../../ui/components/buttons.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { EMOJIS, getEmoji } from '../../../shared/constants/emojis.js';
import { formatPermissionName } from '../../../shared/constants/permissions.js';
import { safeReply } from '../../utils/response.js';
import { truncateText } from '../../ui/utils/limits.js';

export const HELP_CATEGORIES = Object.freeze({
  utility: {
    key: 'utility',
    emojiKey: 'GEAR',
    emoji: EMOJIS.GEAR,
    label: 'Utility',
    description: 'Bot status, ping, prefix & info',
    color: COLORS.LAVENDER,
  },
  gaming: {
    key: 'gaming',
    emojiKey: 'GAME',
    emoji: EMOJIS.GAME,
    label: 'Gaming',
    description: 'Mini-games, XP & leaderboards',
    color: COLORS.PRIMARY,
  },
  arena: {
    key: 'arena',
    emojiKey: 'TROPHY',
    emoji: EMOJIS.TROPHY,
    label: 'Arena',
    description: 'Tournaments, Elo, clans & seasons',
    color: COLORS.CYAN,
  },
  economy: {
    key: 'economy',
    emojiKey: 'GEM',
    emoji: EMOJIS.GEM,
    label: 'Economy',
    description: 'Coins, rewards, shop & trades',
    color: COLORS.PINK,
  },
  moderation: {
    key: 'moderation',
    emojiKey: 'SHIELD',
    emoji: EMOJIS.SHIELD,
    label: 'Moderation',
    description: 'Ban, kick, warn, timeout & automod',
    color: COLORS.WARNING,
  },
  community: {
    key: 'community',
    emojiKey: 'GLOBE',
    emoji: EMOJIS.GLOBE,
    label: 'Community',
    description: 'Tickets, giveaways, polls & events',
    color: COLORS.CYAN,
  },
  ai: {
    key: 'ai',
    emojiKey: 'SPARKLES',
    emoji: EMOJIS.SPARKLES,
    label: 'AI Companion',
    description: 'Smart chat, Q&A & knowledge',
    color: COLORS.LAVENDER,
  },
  owner: {
    key: 'owner',
    emojiKey: 'LOCK',
    emoji: EMOJIS.LOCK,
    label: 'Owner',
    description: 'Bot administration controls',
    color: COLORS.INFO,
    ownerOnly: true,
  },
});

const CATEGORY_ORDER = Object.keys(HELP_CATEGORIES);

const COMMAND_EXAMPLES = Object.freeze({
  help: '/help category:gaming',
  ping: '/ping',
  uptime: '/uptime',
  prefix: '/prefix set:!',
  ban: '/ban user:@member reason:Spam',
  kick: '/kick user:@member reason:Rule break',
  timeout: '/timeout user:@member duration:10m',
  warn: '/warn user:@member reason:Warning',
  rps: '/rps opponent:@friend',
  tictactoe: '/tictactoe opponent:@friend',
  quiz: '/quiz category:gaming',
  balance: '/balance',
  daily: '/daily',
  profile: '/profile',
  tournament: '/tournament list',
  ai: '/ai ask prompt:Who is #1?',
});

/**
 * Checks whether a user ID is authorized as a bot owner.
 */
export function isBotOwner(userId, env = process.env) {
  if (!userId) return false;
  const configured = String(env.OWNER_ID || env.BOT_OWNER_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return userId === BOT_CREATOR_ID || configured.includes(userId);
}

/**
 * Returns categories visible to a user (hides owner category from ordinary users).
 */
export function getVisibleCategories(userId = null, env = process.env) {
  const owner = isBotOwner(userId, env);
  return CATEGORY_ORDER
    .map((key) => HELP_CATEGORIES[key])
    .filter((cat) => owner || !cat.ownerOnly);
}

/**
 * Groups registered commands dynamically by category from client.commands.
 */
export function buildDynamicCommandSummary(client, { includeOwner = false } = {}) {
  const grouped = new Map();
  for (const key of CATEGORY_ORDER) grouped.set(key, []);

  const commands = client?.commands;
  if (!commands || commands.size === 0) return grouped;

  for (const cmd of commands.values()) {
    if (cmd.ownerOnly && !includeOwner) continue;
    const rawCat = String(cmd.category || 'utility').toLowerCase();
    const cat = HELP_CATEGORIES[rawCat] ? rawCat : 'utility';
    grouped.get(cat).push(cmd);
  }
  for (const list of grouped.values()) {
    list.sort((a, b) => a.data.name.localeCompare(b.data.name));
  }
  return grouped;
}

/**
 * Resolves a safe category emoji (custom animated emoji with Unicode fallback).
 */
function catEmoji(cat) {
  return getEmoji(cat.emojiKey, cat.emoji || '•');
}

/**
 * Builds the Help Center interactive rows:
 * 1) Category Select Menu
 * 2) Quick Colored Buttons: [Gaming] [Economy] [Moderation] [Utility] (+ [Home] inside a category)
 * 3) Brand Link Buttons: [Invite RAVIX] [Dashboard] [Owner's Server]
 */
export function buildHelpComponents(userId = null, currentCategory = null, env = process.env) {
  const visible = getVisibleCategories(userId, env);

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('help_category_select')
    .setPlaceholder('Explore RAVIX commands...')
    .addOptions(
      visible.map((cat) => ({
        label: cat.label,
        description: truncateText(cat.description, 95),
        value: cat.key,
        emoji: catEmoji(cat),
        default: cat.key === currentCategory,
      }))
    );

  const quickRow = new ActionRowBuilder().addComponents(
    primaryButton({
      customId: 'help_quick_gaming',
      label: 'Gaming',
      emoji: getEmoji('GAME', '🎮'),
    }),
    successButton({
      customId: 'help_quick_economy',
      label: 'Economy',
      emoji: getEmoji('GEM', '💎'),
    }),
    dangerButton({
      customId: 'help_quick_moderation',
      label: 'Moderation',
      emoji: getEmoji('SHIELD', '🛡️'),
    }),
    secondaryButton({
      customId: 'help_quick_utility',
      label: 'Utility',
      emoji: getEmoji('GEAR', '⚙️'),
    })
  );

  if (currentCategory) {
    quickRow.addComponents(
      secondaryButton({
        customId: 'help_nav_home',
        label: 'Home',
        emoji: getEmoji('FOX', '🦊'),
      })
    );
  }

  return [new ActionRowBuilder().addComponents(selectMenu), quickRow, brandLinksRow()];
}

/**
 * Builds a minimalist, balanced two-column Help Center home embed
 * with live dynamic command counts and bot status/latency.
 */
export function buildHelpHomeEmbed(client, userId = null, env = process.env) {
  const owner = isBotOwner(userId, env);
  const visible = getVisibleCategories(userId, env);
  const grouped = buildDynamicCommandSummary(client, { includeOwner: owner });
  const totalCommands = [...grouped.values()].reduce((sum, list) => sum + list.length, 0);
  const rawPing = client?.ws?.ping;
  const statusText =
    typeof rawPing === 'number' && rawPing >= 0 ? `Online · ${rawPing}ms` : 'Online';
  const avatarUrl = client?.user?.displayAvatarURL?.({ size: 256 }) ?? null;

  const formatCat = (cat) => {
    const count = grouped.get(cat.key)?.length ?? 0;
    return `${catEmoji(cat)} **${cat.label}** \`${count}\`\n-# ${cat.description}`;
  };

  const mid = Math.ceil(visible.length / 2);
  const leftCol = visible.slice(0, mid).map(formatCat).join('\n');
  const rightCol = visible.slice(mid).map(formatCat).join('\n');

  const embed = withBrandAuthor(baseEmbed(COLORS.PRIMARY), 'RAVIX · HELP CENTER', avatarUrl)
    .setTitle('Welcome to RAVIX')
    .setDescription(
      `Your gaming and server companion.\n\n` +
        `\`${totalCommands} commands\` · \`${visible.length} categories\` · ${getEmoji('ONLINE', '🟢')} \`${statusText}\``
    )
    .addFields(
      { name: '\u200b', value: leftCol || '\u200b', inline: true },
      { name: '\u200b', value: rightCol || '\u200b', inline: true }
    );

  if (avatarUrl) embed.setThumbnail(avatarUrl);
  return embed;
}

/**
 * Builds a clean detail embed for a single category from the live command registry.
 */
export function buildCategoryEmbed(category, client = null, userId = null, env = process.env) {
  const key = String(category || '').toLowerCase();
  const cat = HELP_CATEGORIES[key];
  if (!cat) return null;

  const owner = isBotOwner(userId, env);
  if (cat.ownerOnly && !owner) return null;

  const grouped = buildDynamicCommandSummary(client, { includeOwner: owner });
  const commands = grouped.get(key) ?? [];
  const avatarUrl = client?.user?.displayAvatarURL?.({ size: 256 }) ?? null;

  const lines = commands.length > 0
    ? commands.map((cmd) => {
        const name = cmd.data.name;
        const desc = truncateText(cmd.data.description || 'No description', 85);
        const meta = [];
        if (cmd.ownerOnly) {
          meta.push('Bot Owner');
        } else if (Array.isArray(cmd.permissions) && cmd.permissions.length > 0) {
          meta.push(cmd.permissions.map(formatPermissionName).join(', '));
        }
        if (cmd.cooldown) meta.push(`${cmd.cooldown}s`);
        if (cmd.premium) meta.push('Premium');
        const ex = COMMAND_EXAMPLES[name];
        const metaStr = meta.length ? ` · *${meta.join(', ')}*` : '';
        const exStr = ex ? `\n-# Example: \`${ex}\`` : '';
        return `**\`/${name}\`** — ${desc}${metaStr}${exStr}`;
      })
    : ['*No active commands registered in this category.*'];

  const description = truncateText(
    `${cat.description}\n\n${lines.join('\n')}`,
    4000
  );

  const embed = withBrandAuthor(
    baseEmbed(cat.color),
    `RAVIX · ${cat.label.toUpperCase()}`,
    avatarUrl
  )
    .setTitle(`${catEmoji(cat)} ${cat.label} · ${commands.length}`)
    .setDescription(description);

  if (avatarUrl) embed.setThumbnail(avatarUrl);
  return embed;
}

/**
 * Centralized interaction handler for Help Center select menus & nav buttons.
 */
export async function handleHelpInteraction(interaction, client) {
  const userId = interaction.user?.id ?? null;

  if (interaction.isStringSelectMenu?.() && interaction.customId === 'help_category_select') {
    const selected = interaction.values?.[0];
    const embed = buildCategoryEmbed(selected, client, userId);
    if (!embed) {
      return interaction.reply({
        embeds: [errorEmbed('Access Restricted', 'That category is unavailable or restricted.')],
        ephemeral: true,
      }).catch(() => {});
    }
    return interaction.update({
      embeds: [embed],
      components: buildHelpComponents(userId, selected),
    }).catch(() => {});
  }

  if (interaction.isButton?.() && interaction.customId.startsWith('help_quick_')) {
    const target = interaction.customId.replace('help_quick_', '');
    const embed = buildCategoryEmbed(target, client, userId);
    if (!embed) {
      return interaction.reply({
        embeds: [errorEmbed('Access Restricted', 'That category is unavailable or restricted.')],
        ephemeral: true,
      }).catch(() => {});
    }
    return interaction.update({
      embeds: [embed],
      components: buildHelpComponents(userId, target),
    }).catch(() => {});
  }

  if (interaction.isButton?.() && interaction.customId === 'help_nav_home') {
    return interaction.update({
      embeds: [buildHelpHomeEmbed(client, userId)],
      components: buildHelpComponents(userId, null),
    }).catch(() => {});
  }

  if (
    interaction.isButton?.() &&
    (interaction.customId.startsWith('help_nav_prev:') || interaction.customId.startsWith('help_nav_next:'))
  ) {
    const target = interaction.customId.split(':')[1];
    const embed = buildCategoryEmbed(target, client, userId);
    if (!embed) {
      return interaction.update({
        embeds: [buildHelpHomeEmbed(client, userId)],
        components: buildHelpComponents(userId, null),
      }).catch(() => {});
    }
    return interaction.update({
      embeds: [embed],
      components: buildHelpComponents(userId, target),
    }).catch(() => {});
  }

  return false;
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
          { name: 'Utility', value: 'utility' },
          { name: 'Gaming', value: 'gaming' },
          { name: 'Arena', value: 'arena' },
          { name: 'Economy', value: 'economy' },
          { name: 'Moderation', value: 'moderation' },
          { name: 'Community', value: 'community' },
          { name: 'AI Companion', value: 'ai' },
          { name: 'Owner', value: 'owner' }
        )
    ),

  async execute(interaction, client) {
    const userId = interaction.user?.id ?? null;
    const category = interaction.options.getString('category');

    if (category) {
      const embed = buildCategoryEmbed(category, client, userId);
      if (!embed) {
        await safeReply(
          interaction,
          { embeds: [errorEmbed('Restricted or Unknown Category', `Category \`${category}\` is not available.`)] },
          { ephemeral: true }
        );
        return;
      }
      await safeReply(
        interaction,
        { embeds: [embed], components: buildHelpComponents(userId, category) },
        { ephemeral: true }
      );
      return;
    }

    await safeReply(
      interaction,
      {
        embeds: [buildHelpHomeEmbed(client, userId)],
        components: buildHelpComponents(userId, null),
      },
      { ephemeral: true }
    );
  },
};
