# RAVIX — Achievements

Achievements are tracked per `(guildId, userId, achievementId)` in `PlayerAchievement` with a unique compound index so unlocking is strictly idempotent.

| ID | Name | Requirement | Reward | Rarity |
|----|------|-------------|--------|--------|
| `FIRST_WIN` | First Victory | Win 1 game | 100 XP / 100 coins | Common |
| `GAME_MASTER` | Game Master | Complete 100 games | 500 XP / 500 coins | Epic |
| `QUIZ_EXPERT` | Quiz Expert | 50 correct quiz answers | 400 XP / 350 coins | Rare |
| `TIC_TAC_TOE_CHAMPION` | Tic-Tac-Toe Champion | Win 25 Tic-Tac-Toe games | 450 XP / 400 coins | Rare |
| `HIGH_ROLLER` | High Roller | Roll max possible dice value | 150 XP / 200 coins | Uncommon |
| `LEVEL_10` | Rising Fox | Reach level 10 | 250 XP / 300 coins | Uncommon |
| `LEVEL_25` | Cyber Legend | Reach level 25 | 1000 XP / 1000 coins | Legendary |
| `DAILY_PLAYER` | Dedicated Challenger | Complete 7 daily challenges | 350 XP / 350 coins | Rare |
| `WEALTHY_PLAYER` | RAVIX Mogul | Reach 10,000 coins | 500 XP / 500 coins | Epic |
