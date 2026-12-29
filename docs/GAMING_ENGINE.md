# RAVIX — Gaming Engine Architecture (Phase 2)

## Structure

```text
bot/games/
├── engines/     # Pure, deterministic game logic (no Discord UI)
│   ├── rpsEngine.js
│   ├── tictactoeEngine.js
│   ├── quizEngine.js
│   ├── guessEngine.js
│   └── diceEngine.js
├── managers/    # Multiplayer lifecycle & persistence
│   ├── turnManager.js
│   ├── sessionManager.js
│   ├── challengeManager.js
│   └── gameManager.js
├── services/    # Shared progression, economy, rewards, achievements, leaderboards
│   ├── xpService.js
│   ├── economyService.js
│   ├── achievementService.js
│   ├── leaderboardService.js
│   └── rewardService.js
└── utils/
    ├── gameConstants.js
    ├── gameValidation.js
    └── gameEmbeds.js
```

## Centralized Reward Pipeline (`rewardService.js`)

1. Atomically claims `rewardsProcessed: true` on `GameSession` so sessions can never be rewarded twice.
2. Grants XP via `xpService.grantXp()`.
3. Credits coins via `economyService.creditCoins()` using idempotency key `reward:<sessionId>:<userId>`.
4. Updates `Player` game stats, win streaks, and `favoriteGame`.
5. Updates `DailyChallenge` objective progress (`win_games`, `earn_xp`).
6. Evaluates and idempotently unlocks achievements via `achievementService.evaluateAchievements()`.
7. Persists an immutable `GameHistory` record with unique `sessionId`.

## Restart Safety

`startSessionExpiryJob()` runs on `ready` and every 60s to mark overdue `waiting`/`pending`/`active` MongoDB sessions as `expired`. On graceful shutdown, `stopSessionExpiryJob()` clears the interval cleanly.
