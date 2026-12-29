// ============================================================
// RAVIX — /achievements
// ============================================================

import { SlashCommandBuilder } from 'discord.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';
import { ACHIEVEMENT_DEFINITIONS } from '../../games/utils/gameConstants.js';
import { getPlayerAchievements } from '../../games/services/achievementService.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('achievements')
    .setDescription('View unlocked and available RAVIX achievements')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('Player to inspect (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user') ?? interaction.user;
    await safeDefer(interaction);

    const unlocked = await getPlayerAchievements(interaction.guild.id, target.id);
    const unlockedIds = new Set(unlocked.map((a) => a.id));

    const lines = ACHIEVEMENT_DEFINITIONS.map((def) => {
      const has = unlockedIds.has(def.id);
      const badge = has ? '✅' : '🔒';
      return `${badge} ${def.icon} **${def.name}** — ${def.description}\n> Reward: \`+${def.rewards.xp} XP\` • \`+${def.rewards.coins} coins\``;
    });

    const embed = baseEmbed(COLORS.PINK)
      .setTitle(`🏆 ${target.username}'s Achievements (${unlocked.length}/${ACHIEVEMENT_DEFINITIONS.length})`)
      .setThumbnail(target.displayAvatarURL?.({ size: 256 }) ?? null)
      .setDescription(lines.join('\n\n'));

    await safeReply(interaction, { embeds: [embed] });
  },
};
