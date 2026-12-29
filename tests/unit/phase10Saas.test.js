import { describe, it, expect } from 'vitest';
import crypto from 'crypto';
import request from 'supertest';
import { createApiApp } from '../../api/index.js';
import { verifyHmacSignature } from '../../api/payments/webhookValidator.js';
import { isSubscriptionActiveOrInGrace, checkQuotaLimit } from '../../api/subscriptions/entitlementService.js';
import { validateCoupon, applyCouponDiscountMinor } from '../../api/billing/couponService.js';
import { isPlatformAdminUser } from '../../api/middleware/requirePlatformAdmin.js';
import Tenant from '../../database/models/Tenant.js';
import SubscriptionPlan from '../../database/models/SubscriptionPlan.js';
import SubscriptionEvent from '../../database/models/SubscriptionEvent.js';
import Coupon from '../../database/models/Coupon.js';

describe('Phase 10 — SaaS Platform, Payments & Monetization', () => {
  const secret = 'test-webhook-secret-xyz';

  it('verifies HMAC-SHA256 webhook signatures and rejects forged/missing signatures', () => {
    const payload = { eventId: 'evt_1', eventType: 'invoice.paid' };
    const sig = crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');

    expect(verifyHmacSignature({ rawBody: payload, signature: sig, secret }).valid).toBe(true);
    expect(verifyHmacSignature({ rawBody: payload, signature: 'sha256=' + sig, secret }).valid).toBe(true);
    expect(verifyHmacSignature({ rawBody: payload, signature: 'forged', secret }).valid).toBe(false);
    expect(verifyHmacSignature({ rawBody: payload, signature: '', secret }).valid).toBe(false);
    expect(verifyHmacSignature({ rawBody: payload, signature: sig, secret: '' }).valid).toBe(false);
  });

  it('enforces subscription lifecycle states, grace periods, and quotas', () => {
    const now = 1_000_000;
    expect(isSubscriptionActiveOrInGrace({ status: 'active' }, now)).toBe(true);
    expect(isSubscriptionActiveOrInGrace({ status: 'trialing' }, now)).toBe(true);
    expect(isSubscriptionActiveOrInGrace({ status: 'canceled' }, now)).toBe(false);
    expect(isSubscriptionActiveOrInGrace({ status: 'past_due', gracePeriodEnd: new Date(now + 10_000) }, now)).toBe(true);
    expect(isSubscriptionActiveOrInGrace({ status: 'past_due', gracePeriodEnd: new Date(now - 10_000) }, now)).toBe(false);

    expect(checkQuotaLimit({ currentUsage: 5, limit: 10 })).toEqual({ allowed: true, remaining: 5 });
    expect(checkQuotaLimit({ currentUsage: 10, limit: 10 })).toEqual({ allowed: false, remaining: 0 });
  });

  it('validates coupons and computes integer minor-unit discounts accurately', () => {
    const now = 1_000_000;
    const pct = { active: true, type: 'percent', value: 25, maxRedemptions: 10, redeemedCount: 2, eligiblePlans: ['pro'] };
    expect(validateCoupon(pct, { planId: 'pro', now }).valid).toBe(true);
    expect(validateCoupon(pct, { planId: 'enterprise', now }).valid).toBe(false);
    expect(applyCouponDiscountMinor(999, pct)).toBe(750);

    expect(validateCoupon({ ...pct, redeemedCount: 10 }, { planId: 'pro', now }).valid).toBe(false);
    expect(validateCoupon({ ...pct, expiresAt: new Date(now - 1) }, { planId: 'pro', now }).valid).toBe(false);
    expect(applyCouponDiscountMinor(1000, { type: 'fixed', value: 400 })).toBe(600);
  });

  it('restricts platform admin authorization strictly to configured IDs', () => {
    const env = { BOT_OWNER_ID: '111111111111111111', PLATFORM_OPERATOR_IDS: '222222222222222222' };
    expect(isPlatformAdminUser('111111111111111111', env)).toBe(true);
    expect(isPlatformAdminUser('222222222222222222', env)).toBe(true);
    expect(isPlatformAdminUser('999999999999999999', env)).toBe(false);
  });

  it('defines unique indexes on SaaS models and rejects forged webhooks & unauth admin calls', async () => {
    expect(Tenant.schema.path('tenantId').options.unique).toBe(true);
    expect(Tenant.schema.path('guildId').options.unique).toBe(true);
    expect(SubscriptionPlan.schema.path('planId').options.unique).toBe(true);
    expect(SubscriptionEvent.schema.path('providerEventId').options.unique).toBe(true);
    expect(Coupon.schema.path('code').options.unique).toBe(true);

    const app = createApiApp({
      env: { NODE_ENV: 'test', SESSION_SECRET: 'test-session-secret-phase10-123456', DASHBOARD_URL: 'http://localhost:5173' },
      useMemoryStore: true,
    });

    const forged = await request(app).post('/api/payments/webhook').send({ eventId: 'e1', eventType: 'invoice.paid' });
    expect(forged.status).toBe(401);
    expect(forged.body.error.code).toBe('INVALID_WEBHOOK_SIGNATURE');

    const admin = await request(app).get('/api/saas-admin/overview');
    expect(admin.status).toBe(401);
  });
});
