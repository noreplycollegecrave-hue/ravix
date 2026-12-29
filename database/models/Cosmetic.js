import mongoose from 'mongoose';

const cosmeticSchema = new mongoose.Schema(
  {
    cosmeticId: { type: String, required: true, unique: true },
    name: { type: String, required: true, maxlength: 80 },
    type: { type: String, enum: ['badge', 'frame', 'banner', 'title', 'theme'], required: true },
    rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
    priceCoins: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Cosmetic', cosmeticSchema);
