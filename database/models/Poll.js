import mongoose from 'mongoose';

const pollSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    creatorId: { type: String, required: true },
    question: { type: String, required: true, maxlength: 500 },
    options: [
      {
        label: { type: String, required: true },
        votes: [{ type: String }], // array of user IDs
        emoji: { type: String, default: null },
      },
    ],
    status: { type: String, default: 'active', enum: ['active', 'ended'] },
    multiVote: { type: Boolean, default: false },
    endsAt: { type: Date, default: null },
  },
  { timestamps: true }
);

pollSchema.index({ guildId: 1, status: 1 });

export default mongoose.model('Poll', pollSchema);
