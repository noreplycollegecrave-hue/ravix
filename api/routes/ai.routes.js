// ============================================================
// RAVIX AI — Phase 9 API Routes (Never Exposes Provider Keys)
// ============================================================

import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { requireGuildAccess } from '../middleware/requireGuildAccess.js';
import { csrfProtection } from '../middleware/csrf.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { sendApiError, sendApiSuccess } from '../utils/apiResponse.js';
import AIConfiguration from '../../database/models/AIConfiguration.js';
import AIKnowledgeDocument from '../../database/models/AIKnowledgeDocument.js';
import AIUsage from '../../database/models/AIUsage.js';

const router = Router();

const aiConfigPatchSchema = z.object({
  enabled: z.boolean().optional(),
  personality: z.enum(['friendly', 'cute', 'professional', 'gaming_expert', 'community', 'concise']).optional(),
  language: z.string().min(2).max(16).optional(),
  emojiEnabled: z.boolean().optional(),
  moderationAdvisoryEnabled: z.boolean().optional(),
  moderationSensitivity: z.number().min(0.1).max(1).optional(),
  dailyTokenLimit: z.number().int().min(0).max(10_000_000).optional(),
  monthlyTokenLimit: z.number().int().min(0).max(100_000_000).optional(),
}).strict();

const knowledgeDocSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(2).max(80),
  title: z.string().min(2).max(140),
  category: z.enum(['rules', 'faq', 'guide', 'gaming', 'support', 'custom']).optional().default('faq'),
  content: z.string().min(5).max(8000),
});

router.get('/:guildId/ai/config', authenticate, requireGuildAccess, async (req, res) => {
  const cfg = await AIConfiguration.findOne({ guildId: req.params.guildId }).lean();
  return sendApiSuccess(res, {
    ...(cfg ?? { guildId: req.params.guildId, enabled: false, personality: 'friendly', language: 'en' }),
    providerConfigured: Boolean(process.env.AI_PROVIDER && process.env.AI_API_KEY),
  });
});

router.patch(
  '/:guildId/ai/config',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(aiConfigPatchSchema),
  async (req, res) => {
    const cfg = await AIConfiguration.findOneAndUpdate(
      { guildId: req.params.guildId },
      { $set: req.body },
      { upsert: true, new: true }
    );
    return sendApiSuccess(res, cfg);
  }
);

router.get('/:guildId/ai/knowledge', authenticate, requireGuildAccess, async (req, res) => {
  const docs = await AIKnowledgeDocument.find({ guildId: req.params.guildId })
    .sort({ updatedAt: -1 })
    .limit(50)
    .lean();
  return sendApiSuccess(res, docs);
});

router.post(
  '/:guildId/ai/knowledge',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  validateRequest(knowledgeDocSchema),
  async (req, res) => {
    const doc = await AIKnowledgeDocument.findOneAndUpdate(
      { guildId: req.params.guildId, slug: req.body.slug },
      {
        $set: {
          title: req.body.title,
          category: req.body.category,
          content: req.body.content,
          approved: true,
          updatedBy: req.user.discordId,
        },
        $inc: { version: 1 },
      },
      { upsert: true, new: true }
    );
    return sendApiSuccess(res, doc, { status: 201 });
  }
);

router.delete(
  '/:guildId/ai/knowledge/:slug',
  authenticate,
  csrfProtection,
  requireGuildAccess,
  async (req, res) => {
    const deleted = await AIKnowledgeDocument.findOneAndDelete({
      guildId: req.params.guildId,
      slug: req.params.slug,
    });
    if (!deleted) return sendApiError(res, 404, 'DOC_NOT_FOUND', 'Knowledge document not found.');
    return sendApiSuccess(res, { deleted: true, slug: req.params.slug });
  }
);

router.get('/:guildId/ai/usage', authenticate, requireGuildAccess, async (req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const summary = await AIUsage.aggregate([
    { $match: { guildId: req.params.guildId, createdAt: { $gte: since } } },
    {
      $group: {
        _id: null,
        requests: { $sum: 1 },
        inputTokens: { $sum: '$inputTokens' },
        outputTokens: { $sum: '$outputTokens' },
        estimatedCostUsd: { $sum: '$estimatedCostUsd' },
      },
    },
  ]);

  return sendApiSuccess(
    res,
    summary[0] ?? { requests: 0, inputTokens: 0, outputTokens: 0, estimatedCostUsd: 0 }
  );
});

export default router;
