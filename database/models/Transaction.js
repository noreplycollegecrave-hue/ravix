import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, unique: true, sparse: true, index: true },
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    senderId: { type: String, default: null },
    recipientId: { type: String, default: null },
    type: {
      type: String,
      required: true,
      enum: [
        'daily',
        'weekly',
        'work',
        'game_win',
        'game_loss',
        'game_draw',
        'challenge',
        'transfer_sent',
        'transfer_received',
        'shop_purchase',
        'admin_add',
        'admin_remove',
        'achievement',
        'tournament',
      ],
    },
    amount: { type: Number, required: true },
    balanceBefore: { type: Number, required: true },
    balanceAfter: { type: Number, required: true },
    status: {
      type: String,
      default: 'completed',
      enum: ['pending', 'completed', 'failed', 'reversed'],
    },
    idempotencyKey: { type: String, default: null },
    description: { type: String, default: '' },
    relatedUserId: { type: String, default: null },
  },
  { timestamps: true }
);

transactionSchema.index({ guildId: 1, userId: 1, createdAt: -1 });
transactionSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
transactionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // 90 day TTL

export default mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
