import mongoose from 'mongoose';

const dailyChallengeSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    dateKey: { type: String, required: true }, // YYYY-MM-DD (UTC)
    objectives: [
      {
        id: { type: String, required: true },
        label: { type: String, required: true },
        type: { type: String, required: true }, // 'win_games', 'quiz_correct', 'earn_xp'
        target: { type: Number, required: true },
        progress: { type: Number, default: 0 },
        completed: { type: Boolean, default: false },
      },
    ],
    rewardXp: { type: Number, default: 200 },
    rewardCoins: { type: Number, default: 150 },
    claimed: { type: Boolean, default: false },
    claimedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

dailyChallengeSchema.index({ guildId: 1, userId: 1, dateKey: 1 }, { unique: true });

export default mongoose.models.DailyChallenge ||
  mongoose.model('DailyChallenge', dailyChallengeSchema);
