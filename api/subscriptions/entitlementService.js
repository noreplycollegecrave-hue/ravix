// ============================================================
// RAVIX SaaS — Centralized Entitlement & Quota Engine
// ============================================================

import Subscription from '../../database/models/Subscription.js';
import SubscriptionPlan from '../../database/models/SubscriptionPlan.js';

const CACHE_TTL_MS = 2 * 60 * 1000;
const entitlementCache = new Map(); // guildId -> { planId, features, quotas, status, expiresAt }

export const FREE_FEATURES = Object.freeze([
  'feature.gaming.basic',
  'feature.moderation.basic',
  'feature.economy.basic',
  'feature.dashboard.basic',
]);

export function isSubscriptionActiveOrInGrace(subscription, now = Date.now()) {
  if (!subscription) return false;
  if (subscription.status === 'active' || subscription.status === 'trialing') {
    return true;
  }
  if (subscription.status === 'past_due' && subscription.gracePeriodEnd) {
    return new Date(subscription.gracePeriodEnd).getTime() > now;
  }
  return false;
}

export function invalidateGuildEntitlements(guildId) {
  entitlementCache.delete(guildId);
}

export function clearEntitlementCache() {
  entitlementCache.clear();
}

export async function getGuildEntitlements(guildId, { now = Date.now() } = {}) {
  if (!guildId) {
    return { planId: 'free', status: 'none', features: [...FREE_FEATURES], quotas: {} };
  }

  const cached = entitlementCache.get(guildId);
  if (cached && now < cached.expiresAt) {
    return cached;
  }

  try {
    const sub = await Subscription.findOne({ guildId }).sort({ updatedAt: -1 }).lean();
    if (!sub || !isSubscriptionActiveOrInGrace(sub, now)) {
      const freeState = {
        planId: 'free',
        status: sub?.status ?? 'none',
        features: [...FREE_FEATURES],
        quotas: {},
        expiresAt: now + CACHE_TTL_MS,
      };
      entitlementCache.set(guildId, freeState);
      return freeState;
    }

    const plan = await SubscriptionPlan.findOne({ planId: sub.planId, active: true }).lean();
    const state = {
      planId: sub.planId,
      status: sub.status,
      features: plan?.features?.length ? plan.features : [...FREE_FEATURES],
      quotas: plan?.quotas ?? {},
      expiresAt: now + CACHE_TTL_MS,
    };
    entitlementCache.set(guildId, state);
    return state;
  } catch {
    // Safe fallback to free features when billing status cannot be verified
    return { planId: 'free', status: 'unavailable', features: [...FREE_FEATURES], quotas: {} };
  }
}

export async function hasGuildEntitlement(guildId, featureKey) {
  const ent = await getGuildEntitlements(guildId);
  return ent.features.includes(featureKey);
}

export function checkQuotaLimit({ currentUsage = 0, limit = null }) {
  if (limit === null || limit === undefined) {
    return { allowed: true, remaining: null };
  }
  const safeUsage = Math.max(0, Number(currentUsage) || 0);
  const safeLimit = Math.max(0, Number(limit) || 0);
  return {
    allowed: safeUsage < safeLimit,
    remaining: Math.max(0, safeLimit - safeUsage),
  };
}
