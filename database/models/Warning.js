import mongoose from 'mongoose';

const warningSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    moderatorId: { type: String, required: true },
    moderatorUsername: { type: String, required: true },
    reason: { type: String, required: true, maxlength: 1000 },
    active: { type: Boolean, default: true },
    expiresAt: { type: Date, default: null },
    caseId: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

warningSchema.index({ guildId: 1, userId: 1, active: 1 });
warningSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, partialFilterExpression: { active: true } });

export default mongoose.model('Warning', warningSchema);
