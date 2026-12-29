import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, required: true, enum: ['percent', 'fixed', 'trial_extension'] },
    value: { type: Number, required: true, min: 1 },
    maxRedemptions: { type: Number, default: null, min: 1 },
    redeemedCount: { type: Number, default: 0, min: 0 },
    eligiblePlans: [{ type: String }],
    expiresAt: { type: Date, default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
