import mongoose from 'mongoose';

const usageRecordSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    metric: { type: String, required: true }, // e.g., 'ai_tokens', 'tournaments', 'api_calls'
    periodKey: { type: String, required: true }, // e.g., '2026-12'
    quantity: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

usageRecordSchema.index({ guildId: 1, metric: 1, periodKey: 1 }, { unique: true });

export default mongoose.model('UsageRecord', usageRecordSchema);
