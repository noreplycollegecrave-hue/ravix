import mongoose from 'mongoose';

const playerRatingSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true },
    gameType: { type: String, default: 'global' },
    rating: { type: Number, default: 1000, min: 0 },
    peakRating: { type: Number, default: 1000, min: 0 },
    tier: {
      type: String,
      default: 'Silver',
      enum: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Champion'],
    },
    wins: { type: Number, default: 0, min: 0 },
    losses: { type: Number, default: 0, min: 0 },
    draws: { type: Number, default: 0, min: 0 },
    placementMatchesPlayed: { type: Number, default: 0, min: 0 },
    lastMatchId: { type: String, default: null },
    flaggedForReview: { type: Boolean, default: false },
  },
  { timestamps: true }
);

playerRatingSchema.index({ guildId: 1, userId: 1, gameType: 1 }, { unique: true });
playerRatingSchema.index({ guildId: 1, gameType: 1, rating: -1 });

export default mongoose.models.PlayerRating || mongoose.model('PlayerRating', playerRatingSchema);
