// ============================================================
// RAVIX UI — Standardized Custom ID System
// Format: ravix:<scope>:<action>:<targetId> (strictly <= 100 chars)
// ============================================================

import { DISCORD_LIMITS } from '../utils/limits.js';

const SAFE_SEGMENT = /^[a-zA-Z0-9_-]+$/;

export function buildCustomId(scope, action, targetId = '0') {
  const parts = [scope, action, targetId].map((p) => String(p ?? '').trim());
  for (const part of parts) {
    if (!part || !SAFE_SEGMENT.test(part)) {
      throw new Error(`Invalid customId segment: "${part}"`);
    }
  }
  const id = `ravix:${parts.join(':')}`;
  if (id.length > DISCORD_LIMITS.CUSTOM_ID) {
    throw new Error(`customId exceeds Discord's ${DISCORD_LIMITS.CUSTOM_ID}-character limit.`);
  }
  return id;
}

export function parseCustomId(raw) {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > DISCORD_LIMITS.CUSTOM_ID) {
    return null;
  }
  const parts = raw.split(':');
  if (parts.length !== 4 || parts[0] !== 'ravix') return null;
  const [, scope, action, targetId] = parts;
  if (!SAFE_SEGMENT.test(scope) || !SAFE_SEGMENT.test(action) || !SAFE_SEGMENT.test(targetId)) {
    return null;
  }
  return { scope, action, targetId };
}
