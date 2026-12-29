import mongoose from 'mongoose';

const aiUsageSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    provider: { type: String, default: 'none' },
    inputTokens: { type: Number, default: 0, min: 0 },
    outputTokens: { type: Number, default: 0, min: 0 },
    estimatedCostUsd: { type: Number, default: 0, min: 0 },
    status: { type: String, default: 'ok', enum: ['ok', 'failed', 'rate_limited', 'unavailable'] },
  },
  { timestamps: true }
);

aiUsageSchema.index({ guildId: 1, createdAt: -1 });
aiUsageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export default mongoose.models.AIUsage || mongoose.model('AIUsage', aiUsageSchema);
