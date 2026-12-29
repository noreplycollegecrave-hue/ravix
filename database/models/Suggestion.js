import mongoose from 'mongoose';

const suggestionSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    content: { type: String, required: true, maxlength: 2000 },
    status: {
      type: String,
      default: 'pending',
      enum: ['pending', 'approved', 'denied', 'implemented'],
    },
    upvotes: [{ type: String }],
    downvotes: [{ type: String }],
    channelId: { type: String, default: null },
    messageId: { type: String, default: null },
    reviewedBy: { type: String, default: null },
    reviewNote: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

suggestionSchema.index({ guildId: 1, status: 1 });

export default mongoose.model('Suggestion', suggestionSchema);
