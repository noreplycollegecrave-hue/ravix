import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    ticketId: { type: String, required: true, unique: true },
    channelId: { type: String, default: null },
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true },
    categoryId: { type: String, default: null },
    categoryName: { type: String, default: 'General' },
    subject: { type: String, default: 'Support Ticket' },
    status: {
      type: String,
      default: 'open',
      enum: ['open', 'closed', 'resolved'],
    },
    claimedBy: { type: String, default: null },
    claimedByUsername: { type: String, default: null },
    closedBy: { type: String, default: null },
    closedReason: { type: String, default: null },
    transcript: { type: String, default: null },
    messages: [
      {
        authorId: { type: String },
        authorUsername: { type: String },
        content: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    closedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ticketSchema.index({ guildId: 1, status: 1 });
ticketSchema.index({ guildId: 1, userId: 1, status: 1 });

export default mongoose.model('Ticket', ticketSchema);
