import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    type: {
      type: String,
      required: true,
      enum: [
        'member_join', 'member_leave',
        'message_delete', 'message_edit', 'message_bulk_delete',
        'channel_create', 'channel_delete', 'channel_update',
        'role_create', 'role_delete', 'role_update',
        'member_ban', 'member_unban', 'member_kick',
        'member_timeout', 'member_warn',
        'voice_join', 'voice_leave', 'voice_move',
        'ticket_open', 'ticket_close',
        'giveaway_start', 'giveaway_end',
        'bot_command',
      ],
    },
    userId: { type: String, default: null },
    username: { type: String, default: null },
    targetId: { type: String, default: null },
    targetName: { type: String, default: null },
    channelId: { type: String, default: null },
    description: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

activityLogSchema.index({ guildId: 1, type: 1, createdAt: -1 });
activityLogSchema.index({ guildId: 1, createdAt: -1 });
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // 90 day TTL

export default mongoose.model('ActivityLog', activityLogSchema);
