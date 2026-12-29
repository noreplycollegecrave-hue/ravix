import mongoose from 'mongoose';

const outboxEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    guildId: { type: String, required: true, index: true },
    eventName: { type: String, required: true, index: true },
    version: { type: Number, default: 1 },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: {
      type: String,
      default: 'pending',
      enum: ['pending', 'delivering', 'delivered', 'failed'],
      index: true,
    },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },
    lastError: { type: String, default: null },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

outboxEventSchema.index({ status: 1, createdAt: 1 });
outboxEventSchema.index({ deliveredAt: 1 }, { expireAfterSeconds: 7 * 24 * 60 * 60, partialFilterExpression: { status: 'delivered' } });

export default mongoose.models.OutboxEvent ||
  mongoose.model('OutboxEvent', outboxEventSchema);
