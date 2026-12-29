// ============================================================
// RAVIX AI — Tool Allowlist & Advisory Moderation Guardrails
// ============================================================

export const ALLOWED_AI_TOOLS = Object.freeze([
  'guild_info',
  'faq_search',
  'player_stats',
  'leaderboard',
  'ticket_info',
  'server_analytics',
]);

export function isToolAllowed(toolName) {
  return ALLOWED_AI_TOOLS.includes(toolName);
}

/**
 * Enforces that AI moderation classifications are strictly advisory for severe actions.
 * Never permits automatic permanent bans based solely on an AI prediction.
 */
export function enforceAdvisoryAction({ category, confidence = 0, proposedAction = 'review' }) {
  const safeCategory = category || 'normal';
  if (safeCategory === 'normal') {
    return { action: 'none', requiresHumanReview: false };
  }

  const severeActions = new Set(['ban', 'permanent_ban', 'kick']);
  if (severeActions.has(proposedAction)) {
    return {
      action: 'human_review',
      requiresHumanReview: true,
      note: 'AI cannot execute severe punitive actions automatically. Human moderator review required.',
    };
  }

  return {
    action: proposedAction,
    requiresHumanReview: confidence < 0.85,
  };
}
