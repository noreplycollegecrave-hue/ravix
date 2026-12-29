import mongoose from 'mongoose';

const tradeSchema = new mongoose.Schema(
  {
    tradeId: { type: String, required: true, unique: true, index: true },
    guildId: { type: String, required: true, index: true },
    senderId: { type: String, required: true },
    recipientId: { type: String, required: true },
    senderItems: [{ itemId: String, name: String, quantity: { type: Number, min: 1 } }],
    recipientItems: [{ itemId: String, name: String, quantity: { type: Number, min: 1 } }],
    senderAccepted: { type: Boolean, default: false },
    recipientAccepted: { type: Boolean, default: false },
    status: {
      type: String,
      default: 'pending',
      enum: ['pending', 'completed', 'rejected', 'cancelled', 'expired'],
    },
    expiresAt: { type: Date, required: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

tradeSchema.index({ guildId: 1, status: 1, expiresAt: 1 });

export default mongoose.models.Trade || mongoose.model('Trade', tradeSchema);
