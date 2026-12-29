# RAVIX — Game Rules

- **Rock Paper Scissors (`/rps`)**: Rock beats Scissors, Scissors beats Paper, Paper beats Rock. Solo vs bot or player opponent.
- **Tic-Tac-Toe (`/tictactoe @player`)**: 3×3 board (`0–8`). Turn order enforced server-side. Occupied squares and wrong-turn moves are rejected. Three in a row wins; full board is a draw.
- **Quiz Battle (`/quiz`)**: 7 categories (`General Knowledge`, `Science`, `Technology`, `Gaming`, `Sports`, `Geography`, `Entertainment`), 3 difficulties (`easy`: 10 pts, `medium`: 20 pts, `hard`: 35 pts). Players cannot submit duplicate answers for the same question.
- **Number Guessing (`/guess`)**: `easy` (1–50, 7 tries), `medium` (1–100, 7 tries), `hard` (1–500, 9 tries) with higher/lower hints.
- **Dice Game (`/dice`)**: 1–10 dice, 2–100 sides. Rolling the maximum total triggers the `HIGH_ROLLER` achievement flag.
- **Coin Flip (`/coinflip`)**: Heads or tails with random outcome and stats tracking. No real-money gambling.
- **Daily Challenges (`/challenge daily`)**: Daily UTC objectives (`win_games`, `quiz_correct`, `earn_xp`). Claimable once per day with `claim:true`.
