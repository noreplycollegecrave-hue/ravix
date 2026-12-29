import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique case ID for moderation actions.
 * Format: CASE-XXXXXXXX (8 uppercase hex chars)
 */
export function generateCaseId() {
  return 'CASE-' + uuidv4().replace(/-/g, '').slice(0, 8).toUpperCase();
}
