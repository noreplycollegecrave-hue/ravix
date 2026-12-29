import mongoose from 'mongoose';

const giveawayEntrySchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    giveawayId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    username: { type: String, default: null },
    enteredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

giveawayEntrySchema.index({ giveawayId: 1, userId: 1 }, { unique: true });

export default mongoose.models.GiveawayEntry ||
  mongoose.model('GiveawayEntry', giveawayEntrySchema);
