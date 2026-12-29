# RAVIX — XP & Leveling

## Default Formula

Implemented in `bot/games/services/xpService.js` and `database/models/Player.js`:

- XP required to advance from level `L` to `L + 1`: `100 × L²` (with levels 0 and 1 each requiring `100 XP`).
- Multi-level jumps are calculated sequentially until remaining XP is below the next threshold.
- Negative or zero XP grants are rejected.

## Default Game Rewards

| Game | Win | Loss | Draw |
|------|-----|------|------|
| RPS | 50 XP / 30 coins | 10 XP / 0 coins | 20 XP / 10 coins |
| Tic-Tac-Toe | 80 XP / 50 coins | 15 XP / 0 coins | 30 XP / 15 coins |
| Quiz Battle | 60 XP / 40 coins | 10 XP / 0 coins | 25 XP / 10 coins |
| Number Guess | 70 XP / 45 coins | 10 XP / 0 coins | — |
| Dice | 35 XP / 20 coins | 5 XP / 0 coins | 15 XP / 5 coins |
| Coin Flip | 30 XP / 20 coins | 5 XP / 0 coins | — |
