import mongoose from 'mongoose';

const giveawaySchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    hostId: { type: String, required: true },
    prize: { type: String, required: true, maxlength: 256 },
    description: { type: String, default: '', maxlength: 1000 },
    winnerCount: { type: Number, required: true, min: 1, max: 20 },
    winners: [{ type: String }],
    participants: [{ type: String }],
    requiredRole: { type: String, default: null },
    status: {
      type: String,
      default: 'active',
      enum: ['active', 'ended', 'cancelled'],
    },
    endsAt: { type: Date, required: true },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

giveawaySchema.index({ guildId: 1, status: 1 });
giveawaySchema.index({ endsAt: 1, status: 1 });

export default mongoose.model('Giveaway', giveawaySchema);
