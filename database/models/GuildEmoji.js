import mongoose from 'mongoose';

const guildEmojiSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    name: { type: String, required: true }, // e.g., 'ravix_online'
    registryKey: { type: String, default: null }, // e.g., 'ONLINE'
    emojiId: { type: String, required: true },
    animated: { type: Boolean, default: false },
    available: { type: Boolean, default: true },
    assetPath: { type: String, default: null }, // metadata path only — never store binary GIFs in MongoDB
    source: { type: String, enum: ['generated', 'synced', 'manual'], default: 'synced' },
    status: { type: String, enum: ['uploaded', 'missing', 'failed'], default: 'uploaded' },
    uploadedAt: { type: Date, default: null },
    lastSyncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

guildEmojiSchema.index({ guildId: 1, name: 1 }, { unique: true });

export default mongoose.model('GuildEmoji', guildEmojiSchema);
