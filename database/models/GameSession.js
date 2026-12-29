import mongoose from 'mongoose';

const gameSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, unique: true, sparse: true, index: true },
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    gameType: {
      type: String,
      required: true,
      enum: ['rps', 'tictactoe', 'quiz', 'numberguess', 'dice', 'coinflip', 'tournament'],
    },
    status: {
      type: String,
      default: 'waiting',
      enum: ['waiting', 'pending', 'active', 'finished', 'completed', 'timeout', 'expired', 'cancelled'],
    },
    players: [
      {
        userId: { type: String, required: true },
        username: { type: String, required: true },
        score: { type: Number, default: 0 },
        symbol: { type: String, default: null },
        isReady: { type: Boolean, default: false },
        result: { type: String, default: null, enum: ['win', 'loss', 'draw', null] },
      },
    ],
    gameState: { type: mongoose.Schema.Types.Mixed, default: {} },
    gameData: { type: mongoose.Schema.Types.Mixed, default: {} },
    currentTurn: { type: String, default: null },
    winner: { type: String, default: null },
    winnerId: { type: String, default: null },
    rewardsProcessed: { type: Boolean, default: false },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

gameSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
gameSessionSchema.index({ guildId: 1, status: 1 });
gameSessionSchema.index({ channelId: 1, status: 1 });
gameSessionSchema.index({ 'players.userId': 1, guildId: 1, status: 1 });

export default mongoose.models.GameSession || mongoose.model('GameSession', gameSessionSchema);
