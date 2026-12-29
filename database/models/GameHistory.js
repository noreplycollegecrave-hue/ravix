import mongoose from 'mongoose';

const gameHistorySchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    sessionId: { type: String },
    gameType: { type: String, required: true },
    players: [
      {
        userId: { type: String, required: true },
        username: { type: String, required: true },
        result: { type: String, required: true, enum: ['win', 'loss', 'draw'] },
        xpEarned: { type: Number, default: 0 },
        coinsEarned: { type: Number, default: 0 },
      },
    ],
    winner: { type: String, default: null },
    winnerId: { type: String, default: null },
    result: { type: String, default: null },
    duration: { type: Number, default: 0 }, // seconds
    gameData: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

gameHistorySchema.index({ guildId: 1, createdAt: -1 });
gameHistorySchema.index({ 'players.userId': 1, guildId: 1, createdAt: -1 });
gameHistorySchema.index({ sessionId: 1 }, { unique: true, sparse: true });
gameHistorySchema.index({ createdAt: 1 }, { expireAfterSeconds: 180 * 24 * 60 * 60 }); // 180 day TTL

export default mongoose.models.GameHistory || mongoose.model('GameHistory', gameHistorySchema);
