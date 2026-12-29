import mongoose from 'mongoose';

const serverEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true },
    creatorId: { type: String, required: true },
    title: { type: String, required: true, maxlength: 150 },
    description: { type: String, default: '', maxlength: 1500 },
    scheduledAt: { type: Date, required: true }, // Stored strictly in UTC
    timezone: { type: String, default: 'UTC' },
    participants: [{ type: String }],
    reminderSent: { type: Boolean, default: false },
    status: {
      type: String,
      default: 'scheduled',
      enum: ['scheduled', 'completed', 'cancelled'],
    },
  },
  { timestamps: true }
);

serverEventSchema.index({ guildId: 1, status: 1, scheduledAt: 1 });
serverEventSchema.index({ status: 1, scheduledAt: 1, reminderSent: 1 });

export default mongoose.models.ServerEvent ||
  mongoose.model('ServerEvent', serverEventSchema);
