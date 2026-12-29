import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    tenantId: { type: String, default: null, index: true },
    provider: { type: String, enum: ['stripe', 'custom', 'disabled'], default: 'custom' },
    providerPaymentId: { type: String, required: true, unique: true },
    subscriptionId: { type: String, default: null },
    amountMinor: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD', uppercase: true },
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed', 'refunded', 'partially_refunded'],
      default: 'pending',
    },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);
