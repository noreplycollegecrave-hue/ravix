import mongoose from 'mongoose';

const featureFlagSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    enabled: { type: Boolean, default: false },
    description: { type: String, default: '', maxlength: 300 },
    updatedBy: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.FeatureFlag || mongoose.model('FeatureFlag', featureFlagSchema);
