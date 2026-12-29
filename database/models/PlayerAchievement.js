import mongoose from 'mongoose';

const playerAchievementSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    achievementId: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

playerAchievementSchema.index({ guildId: 1, userId: 1, achievementId: 1 }, { unique: true });

export default mongoose.models.PlayerAchievement ||
  mongoose.model('PlayerAchievement', playerAchievementSchema);
