import mongoose from 'mongoose';

const battlePassProgressSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    seasonId: { type: String, required: true },
    seasonalXp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
    claimedFreeLevels: [{ type: Number }],
    // Premium entitlements remain disabled until compliant payment integration exists
    premiumEnabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

battlePassProgressSchema.index({ guildId: 1, userId: 1, seasonId: 1 }, { unique: true });

export default mongoose.models.BattlePassProgress ||
  mongoose.model('BattlePassProgress', battlePassProgressSchema);
