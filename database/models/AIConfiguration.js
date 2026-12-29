import mongoose from 'mongoose';

const aiConfigurationSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    enabled: { type: Boolean, default: false },
    personality: {
      type: String,
      default: 'friendly',
      enum: ['friendly', 'cute', 'professional', 'gaming_expert', 'community', 'concise'],
    },
    language: { type: String, default: 'en', maxlength: 16 },
    emojiEnabled: { type: Boolean, default: true },
    allowedChannels: [{ type: String }],
    blockedChannels: [{ type: String }],
    moderationAdvisoryEnabled: { type: Boolean, default: false },
    moderationSensitivity: { type: Number, default: 0.75, min: 0.1, max: 1 },
    dailyTokenLimit: { type: Number, default: 50_000, min: 0 },
    monthlyTokenLimit: { type: Number, default: 500_000, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.AIConfiguration ||
  mongoose.model('AIConfiguration', aiConfigurationSchema);
