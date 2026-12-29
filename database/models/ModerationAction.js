import mongoose from 'mongoose';

const moderationActionSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    moderatorId: { type: String, required: true },
    moderatorUsername: { type: String, required: true },
    action: {
      type: String,
      required: true,
      enum: ['ban', 'unban', 'kick', 'timeout', 'untimeout', 'warn', 'mute', 'unmute', 'clear'],
    },
    reason: { type: String, default: 'No reason provided', maxlength: 1000 },
    duration: { type: Number, default: null }, // ms, for timeout
    caseId: { type: String, required: true, unique: true },
    messageUrl: { type: String, default: null },
  },
  { timestamps: true }
);

moderationActionSchema.index({ guildId: 1, createdAt: -1 });
moderationActionSchema.index({ guildId: 1, userId: 1, createdAt: -1 });

export default mongoose.model('ModerationAction', moderationActionSchema);
