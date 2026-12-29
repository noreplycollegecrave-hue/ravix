import mongoose from 'mongoose';

const platformAdminSchema = new mongoose.Schema(
  {
    discordId: { type: String, required: true, unique: true },
    role: { type: String, enum: ['owner', 'operator', 'support', 'billing'], default: 'operator' },
    active: { type: Boolean, default: true },
    addedBy: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('PlatformAdmin', platformAdminSchema);
