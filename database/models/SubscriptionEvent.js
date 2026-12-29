import mongoose from 'mongoose';

const subscriptionEventSchema = new mongoose.Schema(
  {
    providerEventId: { type: String, required: true, unique: true, index: true },
    provider: { type: String, required: true },
    eventType: { type: String, required: true },
    guildId: { type: String, default: null, index: true },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: { type: String, default: 'processed', enum: ['processed', 'ignored', 'failed'] },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.SubscriptionEvent ||
  mongoose.model('SubscriptionEvent', subscriptionEventSchema);
