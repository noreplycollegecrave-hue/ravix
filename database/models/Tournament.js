import mongoose from 'mongoose';

const tournamentSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    gameType: { type: String, required: true },
    hostId: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    status: {
      type: String,
      default: 'registration',
      enum: ['registration', 'active', 'finished', 'cancelled'],
    },
    participants: [
      {
        userId: { type: String, required: true },
        username: { type: String, required: true },
        score: { type: Number, default: 0 },
        eliminated: { type: Boolean, default: false },
      },
    ],
    maxParticipants: { type: Number, default: 8 },
    minParticipants: { type: Number, default: 4 },
    bracket: { type: mongoose.Schema.Types.Mixed, default: [] },
    currentRound: { type: Number, default: 0 },
    winner: { type: String, default: null },
    prizes: {
      first: { coins: { type: Number, default: 500 }, xp: { type: Number, default: 200 } },
      second: { coins: { type: Number, default: 250 }, xp: { type: Number, default: 100 } },
      third: { coins: { type: Number, default: 100 }, xp: { type: Number, default: 50 } },
    },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    registrationEndsAt: { type: Date, default: null },
  },
  { timestamps: true }
);

tournamentSchema.index({ guildId: 1, status: 1 });

export default mongoose.model('Tournament', tournamentSchema);
