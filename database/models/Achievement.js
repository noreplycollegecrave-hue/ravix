import mongoose from 'mongoose';

const achievementDefinitionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    achievementId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    emoji: { type: String, default: '🏆' },
    icon: { type: String, default: '🏆' },
    category: {
      type: String,
      enum: ['gaming', 'economy', 'social', 'moderation', 'special'],
      default: 'gaming',
    },
    requirement: {
      type: { type: String, required: true },
      value: { type: Number, required: true },
    },
    rewards: {
      xp: { type: Number, default: 0 },
      coins: { type: Number, default: 0 },
    },
    rarity: {
      type: String,
      enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
      default: 'common',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Achievement || mongoose.model('Achievement', achievementDefinitionSchema);
