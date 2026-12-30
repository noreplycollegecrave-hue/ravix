// ============================================================
// RAVIX — Lightweight Discord Embed Animation Utilities
// ============================================================
// Note: Discord rate-limits message edits (~5 edits / 5s per channel).
// Keep animations short (2-3 frames, >= 500ms apart) so responses feel
// crisp and lively without ever hitting rate limits.

export const PULSE_FRAMES = ['◐', '◓', '◑', '◒'];
export const BAR_FRAMES = [
  '▰▰▱▱▱▱▱▱▱▱',
  '▰▰▰▰▰▱▱▱▱▱',
  '▰▰▰▰▰▰▰▰▱▱',
  '▰▰▰▰▰▰▰▰▰▰',
];

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Builds a compact, mobile-friendly progress bar using sleek block characters.
 */
export function buildResponsiveBar(percent, length = 10) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const filled = Math.round((clamped / 100) * length);
  return '▰'.repeat(filled) + '▱'.repeat(length - filled);
}

/**
 * Plays a short sequence of embed frames using `editReply` safely.
 * Fails silently if the message is deleted or an edit is skipped.
 */
export async function playEmbedAnimation(interaction, frames = [], intervalMs = 550) {
  if (!interaction || typeof interaction.editReply !== 'function' || frames.length === 0) {
    return;
  }

  for (let i = 0; i < frames.length; i++) {
    try {
      await interaction.editReply({ embeds: [frames[i]] });
    } catch {
      return;
    }
    if (i < frames.length - 1 && intervalMs > 0) {
      await sleep(intervalMs);
    }
  }
}
