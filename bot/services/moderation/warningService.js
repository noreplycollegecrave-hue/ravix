// ============================================================
// RAVIX — Warning & Configurable Escalation Service
// ============================================================

import { v4 as uuidv4 } from 'uuid';
import Warning from '../../../database/models/Warning.js';
import ModerationAction from '../../../database/models/ModerationAction.js';

export const DEFAULT_ESCALATION_POLICY = Object.freeze([
  { threshold: 3, action: 'timeout', durationMs: 10 * 60_000, label: '10-minute timeout' },
  { threshold: 5, action: 'timeout', durationMs: 60 * 60_000, label: '1-hour timeout' },
  { threshold: 7, action: 'review', durationMs: null, label: 'Moderator review required' },
]);

/**
 * Pure helper: determines whether an active warning count crosses an escalation threshold.
 */
export function evaluateEscalation(activeCount, policy = DEFAULT_ESCALATION_POLICY) {
  const exact = policy.find((rule) => rule.threshold === activeCount);
  if (!exact) return null;
  return exact;
}

export async function addWarning({ guildId, userId, moderatorId, moderatorUsername, reason, expiresAt = null }) {
  const caseId = `W-${uuidv4().slice(0, 8).toUpperCase()}`;

  const warning = await Warning.create({
    guildId,
    userId,
    moderatorId,
    moderatorUsername,
    reason,
    active: true,
    expiresAt,
    caseId,
  });

  await ModerationAction.create({
    guildId,
    userId,
    moderatorId,
    moderatorUsername,
    action: 'warn',
    reason,
    caseId,
  });

  const activeCount = await Warning.countDocuments({ guildId, userId, active: true });
  const escalation = evaluateEscalation(activeCount);

  return { warning, activeCount, escalation };
}

export async function listWarnings(guildId, userId, { activeOnly = true, limit = 25 } = {}) {
  const query = { guildId, userId };
  if (activeOnly) query.active = true;
  return Warning.find(query).sort({ createdAt: -1 }).limit(Math.min(limit, 50)).lean();
}

export async function removeWarning(guildId, caseId) {
  return Warning.findOneAndUpdate(
    { guildId, caseId: caseId.toUpperCase(), active: true },
    { $set: { active: false } },
    { new: true }
  );
}
