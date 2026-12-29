# RAVIX — Commercial SaaS Platform & Monetization (Phase 10)

> *Level Up Your Discord Community.*

## Architecture
- **Multi-Tenant Models:** `Tenant`, `SubscriptionPlan`, `Subscription`, `SubscriptionEvent`, `Coupon`, `FeatureFlag`.
- **Provider-Independent Payments:** `api/payments/paymentProvider.js` defaults to `DisabledPaymentProvider` until a verified payment provider (e.g., Stripe Billing) is configured. Zero card data is stored.
- **Webhook Security:** `api/payments/webhookValidator.js` verifies HMAC-SHA256 signatures via `crypto.timingSafeEqual`; `POST /api/payments/webhook` persists unique `providerEventId` records in `SubscriptionEvent` for strict idempotency and invalidates entitlement caches.
- **Entitlement & Quota Engine:** `api/subscriptions/entitlementService.js` provides cached guild-level entitlements, `past_due` grace-period support, safe fallback to free features, and quota checks.
- **Coupon Engine:** `api/billing/couponService.js` validates expiration, redemption caps, eligible plans, and computes integer minor-unit discounts (never floating-point).
- **Operator-Only SaaS Admin:** `api/middleware/requirePlatformAdmin.js` restricts `/api/saas-admin/*` strictly to `BOT_OWNER_ID` / `PLATFORM_OPERATOR_IDS`.
- **Dashboard:** `dashboard/src/pages/PricingPage.jsx` (`/pricing` and `/dashboard/:guildId/pricing`).
