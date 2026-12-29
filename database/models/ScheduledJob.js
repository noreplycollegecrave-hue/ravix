import mongoose from 'mongoose';

const scheduledJobSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true, unique: true, index: true },
    guildId: { type: String, required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: [
        'giveaway_end',
        'event_reminder',
        'lockdown_expire',
        'voice_cleanup',
        'ticket_cleanup',
        'announcement',
      ],
    },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    runAt: { type: Date, required: true, index: true },
    status: {
      type: String,
      default: 'pending',
      enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 3 },
    lastError: { type: String, default: null },
    processedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

scheduledJobSchema.index({ status: 1, runAt: 1 });

export default mongoose.models.ScheduledJob ||
  mongoose.model('ScheduledJob', scheduledJobSchema);
