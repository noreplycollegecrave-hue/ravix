import mongoose from 'mongoose';

const refundSchema = new mongoose.Schema(
  {
    refundId: { type: String, required: true, unique: true },
    paymentId: { type: String, required: true, index: true },
    guildId: { type: String, required: true, index: true },
    requestedBy: { type: String, required: true },
    approvedBy: { type: String, default: null },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'USD', uppercase: true },
    reason: { type: String, default: '', maxlength: 500 },
    status: { type: String, enum: ['requested', 'approved', 'rejected', 'processed', 'failed'], default: 'requested' },
  },
  { timestamps: true }
);

export default mongoose.model('Refund', refundSchema);
