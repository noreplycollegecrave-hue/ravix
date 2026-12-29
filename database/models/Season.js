import mongoose from 'mongoose';

const seasonSchema = new mongoose.Schema(
  {
    seasonId: { type: String, required: true, unique: true, index: true },
    guildId: { type: String, required: true, index: true },
    name: { type: String, required: true, maxlength: 80 },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    status: { type: String, default: 'active', enum: ['upcoming', 'active', 'ended'] },
    archivedRankings: { type: mongoose.Schema.Types.Mixed, default: [] },
  },
  { timestamps: true }
);

seasonSchema.index({ guildId: 1, status: 1 });

export default mongoose.models.Season || mongoose.model('Season', seasonSchema);
