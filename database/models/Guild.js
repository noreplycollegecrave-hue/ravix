import mongoose from 'mongoose';

const guildSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, unique: true, index: true },
    guildName: { type: String, default: null },
    name: { type: String, required: true },
    icon: { type: String, default: null },
    ownerId: { type: String, required: true },
    memberCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    joinedAt: { type: Date, default: Date.now },
    botJoinedAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
    // Aggregate stats (used by future gaming/economy/mod modules)
    stats: {
      totalGamesPlayed: { type: Number, default: 0 },
      totalXpDistributed: { type: Number, default: 0 },
      totalCoinsDistributed: { type: Number, default: 0 },
      totalModerationActions: { type: Number, default: 0 },
      totalTickets: { type: Number, default: 0 },
      totalGiveaways: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

export default mongoose.models.Guild || mongoose.model('Guild', guildSchema);
