import mongoose from 'mongoose';

const missionSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    missionId: { type: String, required: true },
    title: { type: String, required: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 400 },
    cadence: { type: String, enum: ['daily', 'weekly', 'seasonal'], default: 'daily' },
    objectiveType: { type: String, enum: ['games_played', 'games_won', 'quiz_answered', 'xp_earned'], required: true },
    targetCount: { type: Number, required: true, min: 1 },
    rewardXp: { type: Number, default: 50, min: 0 },
    rewardCoins: { type: Number, default: 100, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

missionSchema.index({ guildId: 1, missionId: 1 }, { unique: true });

export default mongoose.model('Mission', missionSchema);
