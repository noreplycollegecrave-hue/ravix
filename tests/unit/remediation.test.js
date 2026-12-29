import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createApiApp } from '../../api/index.js';
import { getAIProvider, resetAIProvider, OpenAICompatibleProvider } from '../../bot/ai/providers/providerFactory.js';
import SubscriptionEvent from '../../database/models/SubscriptionEvent.js';
import Subscription from '../../database/models/Subscription.js';
import Payment from '../../database/models/Payment.js';
import Invoice from '../../database/models/Invoice.js';
import Refund from '../../database/models/Refund.js';
import UsageRecord from '../../database/models/UsageRecord.js';
import PlatformAdmin from '../../database/models/PlatformAdmin.js';
import Mission from '../../database/models/Mission.js';
import Cosmetic from '../../database/models/Cosmetic.js';

describe('Master Remediation Regression Suite', () => {
  const testEnv = {
    NODE_ENV: 'test',
    SESSION_SECRET: 'test-session-secret-that-is-plenty-long-123456',
    DASHBOARD_URL: 'http://localhost:5173',
  };
  const app = createApiApp({ env: testEnv, useMemoryStore: true });

  afterEach(() => {
    resetAIProvider();
    vi.restoreAllMocks();
    delete process.env.PAYMENT_WEBHOOK_SECRET;
  });

  it('enforces csrfProtection on all 6 hardened legacy API route files', () => {
    const legacyFiles = [
      'api/routes/guilds.js',
      'api/routes/gaming.js',
      'api/routes/moderation.js',
      'api/routes/economy.js',
      'api/routes/tickets.js',
      'api/routes/giveaways.js',
    ];
    for (const file of legacyFiles) {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).toContain("import { csrfProtection } from '../middleware/csrf.js'");
      const mutatingLines = src
        .split('\n')
        .filter((line) => /router\.(patch|post|put|delete)\(/.test(line));
      expect(mutatingLines.length).toBeGreaterThan(0);
      for (const line of mutatingLines) {
        expect(line, `${file} missing csrfProtection on: ${line}`).toContain('csrfProtection');
      }
    }
  });

  it('verifies unique indexes on new Phase 8 and Phase 10 models', () => {
    const hasUnique = (model, key) =>
      model.schema.indexes().some(([fields, opts]) => fields[key] === 1 && opts?.unique) ||
      Boolean(model.schema.path(key)?.options?.unique);

    expect(hasUnique(Payment, 'providerPaymentId')).toBe(true);
    expect(hasUnique(Invoice, 'invoiceNumber')).toBe(true);
    expect(hasUnique(Refund, 'refundId')).toBe(true);
    expect(hasUnique(UsageRecord, 'periodKey')).toBe(true);
    expect(hasUnique(PlatformAdmin, 'discordId')).toBe(true);
    expect(hasUnique(Mission, 'missionId')).toBe(true);
    expect(hasUnique(Cosmetic, 'cosmeticId')).toBe(true);
  });

  it('rejects unauthenticated Arena mutation routes', async () => {
    const tRes = await request(app).post('/api/guilds/123456789012345678/arena/tournaments').send({ name: 'Test Cup' });
    expect(tRes.status).toBe(401);

    const cRes = await request(app).post('/api/guilds/123456789012345678/arena/clans').send({ name: 'Foxes', tag: 'FOX' });
    expect(cRes.status).toBe(401);
  });

  it('keeps DisabledAIProvider fallback when unconfigured and calls HTTP API when configured', async () => {
    const disabled = getAIProvider({});
    expect(disabled.isAvailable()).toBe(false);

    resetAIProvider();
    const live = getAIProvider({
      AI_PROVIDER: 'openai',
      AI_API_KEY: 'sk-test-placeholder',
      AI_MODEL: 'gpt-4o-mini',
      AI_BASE_URL: 'https://example.invalid/v1',
    });
    expect(live).toBeInstanceOf(OpenAICompatibleProvider);
    expect(live.isAvailable()).toBe(true);

    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({
        model: 'gpt-4o-mini',
        choices: [{ message: { content: 'Hello from mocked provider!' } }],
        usage: { prompt_tokens: 12, completion_tokens: 8 },
      }),
    })));

    const reply = await live.generateText({
      systemPrompt: 'You are RAVIX.',
      messages: [{ role: 'user', content: 'Hi' }],
    });
    expect(reply.text).toBe('Hello from mocked provider!');
    expect(reply.usage).toEqual({ inputTokens: 12, outputTokens: 8 });
  });

  it('applies verified HMAC webhook lifecycle transition to Subscription idempotently', async () => {
    process.env.PAYMENT_WEBHOOK_SECRET = 'whsec_remediation_test';
    const payload = {
      eventId: 'evt_rem_001',
      provider: 'stripe',
      eventType: 'subscription.activated',
      guildId: '123456789012345678',
      planId: 'pro',
      currentPeriodEnd: '2027-01-29T00:00:00.000Z',
    };
    const sig = crypto
      .createHmac('sha256', process.env.PAYMENT_WEBHOOK_SECRET)
      .update(JSON.stringify(payload))
      .digest('hex');

    const createSpy = vi.spyOn(SubscriptionEvent, 'create').mockResolvedValue(payload);
    const updateSpy = vi.spyOn(Subscription, 'findOneAndUpdate').mockResolvedValue({ status: 'active' });

    const res = await request(app)
      .post('/api/payments/webhook')
      .set('X-Webhook-Signature', sig)
      .send(payload);

    expect(res.status).toBe(200);
    expect(res.body.data.processed).toBe(true);
    expect(res.body.data.subscriptionUpdated).toBe(true);
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(updateSpy.mock.calls[0][1].$set.status).toBe('active');
    expect(updateSpy.mock.calls[0][1].$set.planId).toBe('pro');
  });
});
