// ============================================================
// RAVIX AI — Guild-Isolated Knowledge Base Retrieval Service
// ============================================================

import AIKnowledgeDocument from '../../../database/models/AIKnowledgeDocument.js';

/**
 * Retrieves approved guild-scoped knowledge documents matching query keywords.
 * Never crosses guild boundaries.
 */
export async function searchKnowledgeBase(guildId, query, limit = 3) {
  if (!guildId || !query) return [];

  const tokens = String(query)
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3)
    .slice(0, 6);

  if (tokens.length === 0) return [];

  const docs = await AIKnowledgeDocument.find({ guildId, approved: true })
    .select('slug title category content version')
    .lean();

  const scored = docs
    .map((doc) => {
      const haystack = `${doc.title} ${doc.content}`.toLowerCase();
      const score = tokens.reduce((sum, tok) => sum + (haystack.includes(tok) ? 1 : 0), 0);
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(limit, 5))
    .map((item) => item.doc);

  return scored;
}
