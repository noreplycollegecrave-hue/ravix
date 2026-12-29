// ============================================================
// RAVIX AI — Scoped Conversation Memory (Guild + User)
// ============================================================

import AIConversation from '../../../database/models/AIConversation.js';

const MAX_MESSAGES = 12;
const TTL_MS = 24 * 60 * 60 * 1000;

export async function getConversationHistory(guildId, userId) {
  const doc = await AIConversation.findOne({ guildId, userId }).lean();
  if (!doc || (doc.expiresAt && new Date(doc.expiresAt).getTime() <= Date.now())) {
    return [];
  }
  return doc.messages || [];
}

export async function appendConversationMessages(guildId, userId, entries = []) {
  const expiresAt = new Date(Date.now() + TTL_MS);
  const doc = await AIConversation.findOneAndUpdate(
    { guildId, userId },
    {
      $push: { messages: { $each: entries, $slice: -MAX_MESSAGES } },
      $set: { expiresAt },
    },
    { upsert: true, new: true }
  );
  return doc.messages;
}

export async function resetConversation(guildId, userId) {
  await AIConversation.deleteOne({ guildId, userId });
}
