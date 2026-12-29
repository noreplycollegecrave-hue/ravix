import mongoose from 'mongoose';

const temporaryVoiceChannelSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    channelId: { type: String, required: true, unique: true, index: true },
    ownerId: { type: String, required: true },
    name: { type: String, required: true },
    userLimit: { type: Number, default: 0, min: 0, max: 99 },
    locked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

temporaryVoiceChannelSchema.index({ guildId: 1, ownerId: 1 });

export default mongoose.models.TemporaryVoiceChannel ||
  mongoose.model('TemporaryVoiceChannel', temporaryVoiceChannelSchema);
