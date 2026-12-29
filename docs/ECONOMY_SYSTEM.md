# RAVIX — Economy System

- **Currency:** `RAVIX COINS` (🪙) — virtual only, no real-money currency.
- **Starting Balance:** `100` coins per guild.
- **Commands:** `/balance`, `/daily`, `/weekly`, `/work`, `/pay`, `/transfer`, `/shop`, `/inventory`, `/richest`, `/transactions`.
- **Safety Guarantees:**
  - Conditional atomic decrements (`balance: { $gte: amount }`) prevent negative balances and double-spending.
  - `/pay` uses Mongoose transactions with `idempotencyKey` (`<key>:send` / `<key>:recv`) to prevent partial or duplicate transfers.
  - Self-transfers, zero/negative amounts, and non-integer amounts are rejected.
  - All transactions are recorded in `Transaction` with `transactionId`, `senderId`, `recipientId`, `balanceBefore`, `balanceAfter`, `status`, and `idempotencyKey`.
