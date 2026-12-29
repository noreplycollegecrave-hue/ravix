import mongoose from 'mongoose';

const subscriptionPlanSchema = new mongoose.Schema(
  {
    planId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, maxlength: 80 },
    description: { type: String, default: '', maxlength: 500 },
    interval: { type: String, enum: ['free', 'month', 'year', 'custom'], default: 'month' },
    // Stored strictly in integer minor units (e.g. cents/paise) — never floating point
    priceMinor: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'USD', uppercase: true, maxlength: 3 },
    features: [{ type: String }],
    quotas: { type: mongoose.Schema.Types.Mixed, default: {} },
    trialDays: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export default mongoose.models.SubscriptionPlan ||
  mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
