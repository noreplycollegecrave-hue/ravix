// ============================================================
// RAVIX AI — Advisory Moderation Classifier
// ============================================================

import { enforceAdvisoryAction } from '../safety/aiGuardrails.js';

const THREAT_REGEX = /\b(kill you|i will hurt|swat you|doxx you)\b/i;
const SPAM_REGEX = /(free nitro|claim your gift|discord-nitro|steamgift)/i;

/**
 * Lightweight deterministic pre-classifier (always advisory for severe actions).
 */
export function classifyMessageAdvisory(content = '') {
  const text = String(content);

  if (THREAT_REGEX.test(text)) {
    const decision = enforceAdvisoryAction({ category: 'threat', confidence: 0.8, proposedAction: 'ban' });
    return { category: 'threat', confidence: 0.8, ...decision };
  }

  if (SPAM_REGEX.test(text)) {
    const decision = enforceAdvisoryAction({ category: 'spam', confidence: 0.9, proposedAction: 'review' });
    return { category: 'spam', confidence: 0.9, ...decision };
  }

  return { category: 'normal', confidence: 0.95, action: 'none', requiresHumanReview: false };
}
