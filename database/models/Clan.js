import mongoose from 'mongoose';

const clanSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    name: { type: String, required: true, maxlength: 40 },
    tag: { type: String, required: true, maxlength: 6 },
    description: { type: String, default: '', maxlength: 400 },
    ownerId: { type: String, required: true },
    coLeaders: [{ type: String }],
    members: [{ type: String }],
    maxMembers: { type: Number, default: 20, min: 2, max: 100 },
    xp: { type: Number, default: 0, min: 0 },
    wins: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

clanSchema.index({ guildId: 1, name: 1 }, { unique: true });
clanSchema.index({ guildId: 1, tag: 1 }, { unique: true });
clanSchema.index({ guildId: 1, xp: -1 });

export default mongoose.models.Clan || mongoose.model('Clan', clanSchema);
