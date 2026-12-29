// ============================================================
// RAVIX — Game Embed Helpers (Cyber Fox Design System)
// ============================================================

import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../../utils/embeds.js';
import { COLORS } from '../../../shared/constants/colors.js';

export function createGameEmbed(title, description, color = COLORS.PRIMARY) {
  const embed = withBrandAuthor(baseEmbed(color), 'RAVIX • GAMING').setTitle(title);
  if (description) embed.setDescription(description);
  return embed;
}

export function createRewardEmbed(title, { xp = 0, coins = 0, leveledUp = false, newLevel = null, achievements = [] } = {}) {
  const lines = [];
  if (xp > 0) lines.push(`✨ **+${xp.toLocaleString()} XP**`);
  if (coins > 0) lines.push(`💎 **+${coins.toLocaleString()} RAVIX Coins**`);
  if (leveledUp && newLevel !== null) lines.push(`🎉 **LEVEL UP! You reached Level ${newLevel}!**`);
  if (achievements.length > 0) {
    lines.push(`🏆 **Unlocked:** ${achievements.map((a) => `${a.icon || '🏆'} ${a.name}`).join(', ')}`);
  }

  return withBrandAuthor(baseEmbed(COLORS.PINK), 'RAVIX • REWARDS')
    .setTitle(title)
    .setDescription(`${BRAND_DIVIDER}\n${lines.join('\n') || 'Match completed!'}`);
}
