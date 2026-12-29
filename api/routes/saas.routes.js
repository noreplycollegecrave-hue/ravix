// ============================================================
// RAVIX SaaS — Subscriptions, Plans, Webhooks & Admin Routes
// ============================================================

import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { requireGuildAccess } from '../middleware/requireGuildAccess.js';
import { requirePlatformAdmin } from '../middleware/requirePlatformAdmin.js';
import { csrfProtection } from '../middleware/csrf.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { verifyHmacSignature } from '../payments/webhookValidator.js';
import { getPaymentProvider } from '../payments/paymentProvider.js';
import { getGuildEntitlements, invalidateGuildEntitlements } from '../subscriptions/entitlementService.js';
import { sendApiError, sendApiSuccess } from '../utils/apiResponse.js';
import SubscriptionPlan from '../../database/models/SubscriptionPlan.js';
import Subscription from '../../database/models/Subscription.js';
import SubscriptionEvent from '../../database/models/SubscriptionEvent.js';
import Tenant from '../../database/models/Tenant.js';
import FeatureFlag from '../../database/models/FeatureFlag.js';

const router = Router();

const planCreateSchema = z.object({
  planId: z.string().regex(/^[a-z0-9_-]+$/).min(2).max(40),
  name: z.string().min(2).max(80),
  description: z.string().max(500).optional().default(''),
  interval: z.enum(['free', 'month', 'year', 'custom']).default('month'),
  priceMinor: z.number().int().min(0),
  currency: z.string().length(3).default('USD'),
  features: z.array(z.string()).default([]),
  quotas: z.record(z.unknown()).optional().default({}),
  trialDays: z.number().int().min(0).max(90).default(0),
  active: z.boolean().default(true),
});

// Public configurable plans catalog (no hardcoded prices)
router.get('/plans', async (_req, res) => {
  const plans = await SubscriptionPlan.find({ active: true }).sort({ priceMinor: 1 }).lean().catch(() => []);
  return sendApiSuccess(res, {
    plans,
    paymentsConfigured: getPaymentProvider().isConfigured(),
  });
});

// Guild subscription status
router.get('/guilds/:guildId/subscription', authenticate, requireGuildAccess, async (req, res) => {
  const [sub, entitlements] = await Promise.all([
    Subscription.findOne({ guildId: req.params.guildId }).sort({ updatedAt: -1 }).lean(),
    getGuildEntitlements(req.params.guildId),
  ]);
  return sendApiSuccess(res, {
    subscription: sub ?? { guildId: req.params.guildId, planId: 'free', status: 'none' },
    entitlements,
    paymentsConfigured: getPaymentProvider().isConfigured(),
  });
});

// Guild entitlements snapshot
router.get('/guilds/:guildId/entitlements', authenticate, requireGuildAccess, async (req, res) => {
  const entitlements = await getGuildEntitlements(req.params.guildId);
  return sendApiSuccess(res, entitlements);
});

const EVENT_TO_STATUS = {
  'subscription.activated': 'active',
  'subscription.trialing': 'trialing',
  'subscription.past_due': 'past_due',
  'subscription.canceled': 'canceled',
  'invoice.paid': 'active',
  'invoice.payment_failed': 'past_due',
};

// Verified & idempotent payment webhook endpoint
router.post('/payments/webhook', async (req, res) => {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || '';
  const signature = req.get('X-Webhook-Signature') || req.get('Stripe-Signature') || '';

  const check = verifyHmacSignature({ rawBody: req.body, signature, secret });
  if (!check.valid) {
    return sendApiError(res, 401, 'INVALID_WEBHOOK_SIGNATURE', check.reason);
  }

  const { eventId, provider = 'custom', eventType, guildId = null, planId = null, currentPeriodEnd = null } = req.body || {};
  if (!eventId || !eventType) {
    return sendApiError(res, 400, 'INVALID_WEBHOOK_PAYLOAD', 'eventId and eventType are required.');
  }

  try {
    await SubscriptionEvent.create({
      providerEventId: eventId,
      provider,
      eventType,
      guildId,
      payload: req.body,
      status: 'processed',
    });
  } catch (err) {
    if (err?.code === 11000) {
      return sendApiSuccess(res, { duplicate: true, eventId });
    }
    return sendApiError(res, 500, 'WEBHOOK_ERROR', 'Failed to persist webhook event.');
  }

  let subscriptionUpdated = false;
  const nextStatus = EVENT_TO_STATUS[eventType];
  if (guildId && nextStatus) {
    const update = { status: nextStatus };
    if (planId) update.planId = planId;
    if (currentPeriodEnd) update.currentPeriodEnd = new Date(currentPeriodEnd);
    await Subscription.findOneAndUpdate(
      { guildId },
      { $set: update, $setOnInsert: { guildId, provider, planId: planId || 'free' } },
      { upsert: true, new: true }
    );
    invalidateGuildEntitlements(guildId);
    subscriptionUpdated = true;
  } else if (guildId) {
    invalidateGuildEntitlements(guildId);
  }

  return sendApiSuccess(res, { processed: true, eventId, subscriptionUpdated });
});

// Operator-only SaaS Admin Overview
router.get('/saas-admin/overview', authenticate, requirePlatformAdmin, async (_req, res) => {
  const [totalTenants, activeSubscriptions, trialingSubscriptions, pastDueSubscriptions, plans] = await Promise.all([
    Tenant.countDocuments(),
    Subscription.countDocuments({ status: 'active' }),
    Subscription.countDocuments({ status: 'trialing' }),
    Subscription.countDocuments({ status: 'past_due' }),
    SubscriptionPlan.countDocuments({ active: true }),
  ]);

  return sendApiSuccess(res, {
    totalTenants,
    activeSubscriptions,
    trialingSubscriptions,
    pastDueSubscriptions,
    activePlans: plans,
  });
});

// Operator-only Plan Create / Update
router.post(
  '/saas-admin/plans',
  authenticate,
  csrfProtection,
  requirePlatformAdmin,
  validateRequest(planCreateSchema),
  async (req, res) => {
    const plan = await SubscriptionPlan.findOneAndUpdate(
      { planId: req.body.planId },
      { $set: req.body, $inc: { version: 1 } },
      { upsert: true, new: true }
    );
    return sendApiSuccess(res, plan, { status: 201 });
  }
);

// Operator-only Feature Flags
router.get('/saas-admin/feature-flags', authenticate, requirePlatformAdmin, async (_req, res) => {
  const flags = await FeatureFlag.find().sort({ key: 1 }).lean();
  return sendApiSuccess(res, flags);
});

export default router;
