// ============================================================
// RAVIX — Game Embed Helpers
// ============================================================

import { baseEmbed } from '../../utils/embeds.js';
import { COLORS } from '../../../shared/constants/colors.js';

export function createGameEmbed(title, description, color = COLORS.PRIMARY) {
  const embed = baseEmbed(color).setTitle(title);
  if (description) embed.setDescription(description);
  return embed;
}

export function createRewardEmbed(title, { xp = 0, coins = 0, leveledUp = false, newLevel = null, achievements = [] } = {}) {
  const lines = [];
  if (xp > 0) lines.push(`✨ **+${xp.toLocaleString()} XP**`);
  if (coins > 0) lines.push(`🪙 **+${coins.toLocaleString()} RAVIX COINS**`);
  if (leveledUp && newLevel !== null) lines.push(`🎉 **LEVEL UP! You reached Level ${newLevel}!**`);
  if (achievements.length > 0) {
    lines.push(`🏆 **Unlocked:** ${achievements.map((a) => `${a.icon || '🏆'} ${a.name}`).join(', ')}`);
  }

  return baseEmbed(COLORS.PINK)
    .setTitle(title)
    .setDescription(lines.join('\n') || 'Match completed!');
}
