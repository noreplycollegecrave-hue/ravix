import mongoose from 'mongoose';

const customCommandSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    trigger: { type: String, required: true, maxlength: 100 },
    response: { type: String, required: true, maxlength: 2000 },
    type: { type: String, default: 'text', enum: ['text', 'embed'] },
    embedColor: { type: String, default: '#8B5CF6' },
    createdBy: { type: String, required: true },
    useCount: { type: Number, default: 0 },
    enabled: { type: Boolean, default: true },
    requiredRole: { type: String, default: null },
    allowedChannels: [{ type: String }],
    cooldownSeconds: { type: Number, default: 0 },
  },
  { timestamps: true }
);

customCommandSchema.index({ guildId: 1, trigger: 1 }, { unique: true });

export default mongoose.model('CustomCommand', customCommandSchema);
