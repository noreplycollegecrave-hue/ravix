// ============================================================
// RAVIX SaaS — Server-Side Coupon Validation Service
// ============================================================

/**
 * Pure validator: checks coupon eligibility, expiration, and redemption limit.
 * Never trusts discount values submitted by the frontend.
 */
export function validateCoupon(coupon, { planId, now = Date.now() } = {}) {
  if (!coupon || !coupon.active) {
    return { valid: false, reason: 'Coupon is invalid or inactive.' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= now) {
    return { valid: false, reason: 'Coupon has expired.' };
  }
  if (coupon.maxRedemptions !== null && coupon.maxRedemptions !== undefined) {
    if ((coupon.redeemedCount || 0) >= coupon.maxRedemptions) {
      return { valid: false, reason: 'Coupon redemption limit has been reached.' };
    }
  }
  if (Array.isArray(coupon.eligiblePlans) && coupon.eligiblePlans.length > 0 && planId) {
    if (!coupon.eligiblePlans.includes(planId)) {
      return { valid: false, reason: 'Coupon is not eligible for the selected plan.' };
    }
  }
  if (coupon.type === 'percent' && (coupon.value <= 0 || coupon.value > 100)) {
    return { valid: false, reason: 'Invalid percentage discount.' };
  }
  return { valid: true, coupon };
}

/**
 * Computes discounted integer minor-unit price without floating-point errors.
 */
export function applyCouponDiscountMinor(priceMinor, coupon) {
  const safePrice = Math.max(0, Math.round(Number(priceMinor) || 0));
  if (!coupon) return safePrice;

  if (coupon.type === 'percent') {
    const discount = Math.floor((safePrice * coupon.value) / 100);
    return Math.max(0, safePrice - discount);
  }
  if (coupon.type === 'fixed') {
    return Math.max(0, safePrice - Math.round(coupon.value));
  }
  return safePrice;
}
