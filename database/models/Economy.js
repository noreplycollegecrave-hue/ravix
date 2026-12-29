import mongoose from 'mongoose';

const economySchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    guildId: { type: String, required: true, index: true },
    username: { type: String, required: true },

    balance: { type: Number, default: 100, min: 0 },
    bank: { type: Number, default: 0, min: 0 },
    totalEarned: { type: Number, default: 0, min: 0 },
    totalSpent: { type: Number, default: 0, min: 0 },
    lifetimeEarned: { type: Number, default: 0, min: 0 },
    lifetimeSpent: { type: Number, default: 0, min: 0 },

    // Cooldowns & streaks
    lastDaily: { type: Date, default: null },
    lastDailyClaim: { type: Date, default: null },
    dailyStreak: { type: Number, default: 0, min: 0 },
    lastWeekly: { type: Date, default: null },
    lastWeeklyClaim: { type: Date, default: null },
    lastWork: { type: Date, default: null },

    // Inventory
    inventory: [
      {
        itemId: { type: String, required: true },
        name: { type: String, required: true },
        description: { type: String, default: '' },
        quantity: { type: Number, default: 1, min: 1 },
        purchasedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

economySchema.index({ userId: 1, guildId: 1 }, { unique: true });
economySchema.index({ guildId: 1, balance: -1 });
economySchema.index({ balance: -1 });

economySchema.methods.credit = async function (amount, session) {
  if (amount <= 0) throw new Error('Credit amount must be positive');
  this.balance += amount;
  this.totalEarned += amount;
  this.lifetimeEarned += amount;
  return this.save({ session });
};

economySchema.methods.debit = async function (amount, session) {
  if (amount <= 0) throw new Error('Debit amount must be positive');
  if (this.balance < amount) throw new Error('Insufficient balance');
  this.balance -= amount;
  this.totalSpent += amount;
  this.lifetimeSpent += amount;
  return this.save({ session });
};

export default mongoose.models.Economy || mongoose.model('Economy', economySchema);
