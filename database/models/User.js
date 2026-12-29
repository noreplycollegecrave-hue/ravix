// ============================================================
// RAVIX — User Model (Evolved for Phase 4 OAuth2)
// ============================================================

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    discordId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true },
    globalName: { type: String, default: null },
    discriminator: { type: String, default: '0' },
    avatar: { type: String, default: null },
    guilds: [{ type: String }],
    lastLogin: { type: Date, default: Date.now },
    lastLoginAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

userSchema.methods.getAvatarURL = function () {
  if (this.avatar) {
    const ext = this.avatar.startsWith('a_') ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${this.discordId}/${this.avatar}.${ext}`;
  }
  try {
    const defaultIndex = (BigInt(this.discordId) >> 22n) % 6n;
    return `https://cdn.discordapp.com/embed/avatars/${defaultIndex}.png`;
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
};

export default mongoose.models.User || mongoose.model('User', userSchema);
