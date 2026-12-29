import mongoose from 'mongoose';

const analyticsSnapshotSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    snapshotDate: { type: String, required: true }, // UTC YYYY-MM-DD
    gaming: {
      gamesPlayed: { type: Number, default: 0 },
      activePlayers: { type: Number, default: 0 },
      xpEarned: { type: Number, default: 0 },
      coinsEarned: { type: Number, default: 0 },
    },
    community: {
      memberJoins: { type: Number, default: 0 },
      memberLeaves: { type: Number, default: 0 },
      ticketVolume: { type: Number, default: 0 },
      giveawayEntries: { type: Number, default: 0 },
      pollParticipation: { type: Number, default: 0 },
      eventParticipation: { type: Number, default: 0 },
    },
    moderation: {
      warnings: { type: Number, default: 0 },
      bans: { type: Number, default: 0 },
      kicks: { type: Number, default: 0 },
      timeouts: { type: Number, default: 0 },
      automodDetections: { type: Number, default: 0 },
    },
    economy: {
      currencyCirculation: { type: Number, default: 0 },
      transactionCount: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

analyticsSnapshotSchema.index({ guildId: 1, snapshotDate: 1 }, { unique: true });

export default mongoose.models.AnalyticsSnapshot ||
  mongoose.model('AnalyticsSnapshot', analyticsSnapshotSchema);
