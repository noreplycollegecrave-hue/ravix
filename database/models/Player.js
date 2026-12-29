import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    guildId: { type: String, required: true, index: true },
    username: { type: String, required: true },
    avatar: { type: String, default: null },

    // XP & Levels (default quadratic formula: 100 * level^2)
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 0, min: 0 },
    totalXp: { type: Number, default: 0, min: 0 },
    lastXpAt: { type: Date, default: null },

    // Mirrored coin balance for fast profile/leaderboard reads (authoritative in Economy)
    coins: { type: Number, default: 100, min: 0 },

    // Game stats
    gamesPlayed: { type: Number, default: 0, min: 0 },
    gamesWon: { type: Number, default: 0, min: 0 },
    gamesLost: { type: Number, default: 0, min: 0 },
    gamesDraw: { type: Number, default: 0, min: 0 },
    winStreak: { type: Number, default: 0, min: 0 },
    bestWinStreak: { type: Number, default: 0, min: 0 },
    favoriteGame: { type: String, default: null },

    // Per-game stats
    gameStats: {
      rps: { played: { type: Number, default: 0 }, won: { type: Number, default: 0 } },
      tictactoe: { played: { type: Number, default: 0 }, won: { type: Number, default: 0 } },
      quiz: {
        played: { type: Number, default: 0 },
        won: { type: Number, default: 0 },
        correctAnswers: { type: Number, default: 0 },
      },
      numberGuess: { played: { type: Number, default: 0 }, won: { type: Number, default: 0 } },
      dice: { played: { type: Number, default: 0 }, won: { type: Number, default: 0 }, maxRollHit: { type: Boolean, default: false } },
      coinflip: { played: { type: Number, default: 0 }, won: { type: Number, default: 0 } },
    },

    // Profile visibility
    profileVisibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },

    // Legacy embedded achievements mirror
    achievements: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],

    // Daily challenge & streak
    dailyChallenge: {
      date: { type: String, default: null },
      completed: { type: Boolean, default: false },
      progress: { type: Number, default: 0 },
    },
    dailyChallengesCompleted: { type: Number, default: 0, min: 0 },
    dailyStreak: { type: Number, default: 0, min: 0 },
    lastDailyClaim: { type: Date, default: null },
    lastDailyReward: { type: Date, default: null },
  },
  { timestamps: true }
);

playerSchema.index({ guildId: 1, totalXp: -1 });
playerSchema.index({ guildId: 1, level: -1, totalXp: -1 });
playerSchema.index({ guildId: 1, gamesWon: -1 });
playerSchema.index({ guildId: 1, gamesPlayed: -1 });
playerSchema.index({ totalXp: -1 });
playerSchema.index({ userId: 1, guildId: 1 }, { unique: true });

// Phase 2 default formula: XP required for next level = 100 * level^2 (with level 0 -> 1 needing 100 XP)
playerSchema.statics.xpForLevel = function (level) {
  const safeLevel = Math.max(0, Math.floor(level));
  if (safeLevel <= 1) return 100;
  return 100 * safeLevel * safeLevel;
};

playerSchema.statics.levelFromXp = function (totalXp) {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 0;
  let xpAccumulated = 0;
  while (true) {
    const needed = 100 * Math.max(1, level) * Math.max(1, level);
    if (xpAccumulated + needed > safeXp) {
      return {
        level,
        xpIntoLevel: safeXp - xpAccumulated,
        xpForNextLevel: needed,
      };
    }
    xpAccumulated += needed;
    level++;
  }
};

export default mongoose.models.Player || mongoose.model('Player', playerSchema);
