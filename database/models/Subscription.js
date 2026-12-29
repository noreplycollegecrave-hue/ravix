import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    guildId: { type: String, required: true, index: true },
    planId: { type: String, required: true },
    provider: { type: String, default: 'none' },
    providerSubscriptionId: { type: String, default: null },
    status: {
      type: String,
      default: 'incomplete',
      enum: ['incomplete', 'trialing', 'active', 'past_due', 'paused', 'canceled', 'expired'],
      index: true,
    },
    currentPeriodStart: { type: Date, default: null },
    currentPeriodEnd: { type: Date, default: null },
    gracePeriodEnd: { type: Date, default: null },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    canceledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

subscriptionSchema.index({ providerSubscriptionId: 1 }, { unique: true, sparse: true });
subscriptionSchema.index({ guildId: 1, status: 1 });

export default mongoose.models.Subscription ||
  mongoose.model('Subscription', subscriptionSchema);
