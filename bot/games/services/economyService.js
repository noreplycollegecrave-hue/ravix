// ============================================================
// RAVIX — Server-Authoritative Economy Service (Phase 2)
// ============================================================

import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import Economy from '../../../database/models/Economy.js';
import Transaction from '../../../database/models/Transaction.js';
import Player from '../../../database/models/Player.js';
import { ECONOMY_DEFAULTS, SHOP_CATALOG, WORK_SCENARIOS } from '../utils/gameConstants.js';
import { validatePositiveAmount } from '../utils/gameValidation.js';

function newTxId() {
  return `tx_${uuidv4().replace(/-/g, '').slice(0, 14)}`;
}

/**
 * Gets or initializes a guild-scoped wallet with default starting balance (100).
 */
export async function getOrCreateWallet(guildId, userId, username) {
  return Economy.findOneAndUpdate(
    { guildId, userId },
    {
      $set: { username },
      $setOnInsert: {
        balance: ECONOMY_DEFAULTS.STARTING_BALANCE,
        bank: 0,
        totalEarned: 0,
        totalSpent: 0,
        lifetimeEarned: 0,
        lifetimeSpent: 0,
        dailyStreak: 0,
      },
    },
    { upsert: true, new: true }
  );
}

/**
 * Credits coins atomically with optional idempotencyKey.
 */
export async function creditCoins({
  guildId,
  userId,
  username,
  amount,
  type,
  description = '',
  idempotencyKey = null,
  relatedUserId = null,
}) {
  const check = validatePositiveAmount(amount);
  if (!check.valid) throw new Error(check.error);

  if (idempotencyKey) {
    const existing = await Transaction.findOne({ idempotencyKey }).lean();
    if (existing) {
      return { duplicate: true, transaction: existing };
    }
  }

  const wallet = await Economy.findOneAndUpdate(
    { guildId, userId },
    {
      $inc: {
        balance: check.value,
        totalEarned: check.value,
        lifetimeEarned: check.value,
      },
      $set: { username },
    },
    { upsert: true, new: true }
  );

  const balanceBefore = wallet.balance - check.value;

  const transaction = await Transaction.create({
    transactionId: newTxId(),
    guildId,
    userId,
    recipientId: userId,
    type,
    amount: check.value,
    balanceBefore,
    balanceAfter: wallet.balance,
    status: 'completed',
    idempotencyKey: idempotencyKey || undefined,
    description,
    relatedUserId,
  });

  // Mirror balance on Player for fast profile reads
  await Player.updateOne({ guildId, userId }, { $set: { coins: wallet.balance } }).catch(() => {});

  return { duplicate: false, wallet, transaction };
}

/**
 * Atomic conditional debit — prevents negative balances and double spending even under concurrency.
 */
export async function debitCoins({
  guildId,
  userId,
  amount,
  type,
  description = '',
  idempotencyKey = null,
  relatedUserId = null,
}) {
  const check = validatePositiveAmount(amount);
  if (!check.valid) throw new Error(check.error);

  if (idempotencyKey) {
    const existing = await Transaction.findOne({ idempotencyKey }).lean();
    if (existing) {
      return { duplicate: true, transaction: existing };
    }
  }

  // Conditional atomic decrement: balance MUST be >= amount
  const updated = await Economy.findOneAndUpdate(
    { guildId, userId, balance: { $gte: check.value } },
    {
      $inc: {
        balance: -check.value,
        totalSpent: check.value,
        lifetimeSpent: check.value,
      },
    },
    { new: true }
  );

  if (!updated) {
    throw new Error('Insufficient balance.');
  }

  const transaction = await Transaction.create({
    transactionId: newTxId(),
    guildId,
    userId,
    senderId: userId,
    type,
    amount: -check.value,
    balanceBefore: updated.balance + check.value,
    balanceAfter: updated.balance,
    status: 'completed',
    idempotencyKey: idempotencyKey || undefined,
    description,
    relatedUserId,
  });

  await Player.updateOne({ guildId, userId }, { $set: { coins: updated.balance } }).catch(() => {});

  return { duplicate: false, wallet: updated, transaction };
}

/**
 * Atomic peer-to-peer transfer (/pay) preventing self-transfer, overspend, and duplicates.
 */
export async function payUser({
  guildId,
  fromUserId,
  fromUsername,
  toUserId,
  toUsername,
  amount,
  idempotencyKey = null,
}) {
  if (!fromUserId || !toUserId) throw new Error('Invalid sender or recipient.');
  if (fromUserId === toUserId) throw new Error('You cannot pay yourself.');

  const check = validatePositiveAmount(amount);
  if (!check.valid) throw new Error(check.error);

  if (idempotencyKey) {
    const existing = await Transaction.findOne({ idempotencyKey: `${idempotencyKey}:send` }).lean();
    if (existing) {
      return { duplicate: true, transaction: existing };
    }
  }

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const sender = await Economy.findOneAndUpdate(
        { guildId, userId: fromUserId, balance: { $gte: check.value } },
        {
          $inc: {
            balance: -check.value,
            totalSpent: check.value,
            lifetimeSpent: check.value,
          },
          $set: { username: fromUsername },
        },
        { new: true, session }
      );

      if (!sender) {
        throw new Error('Insufficient balance.');
      }

      const receiver = await Economy.findOneAndUpdate(
        { guildId, userId: toUserId },
        {
          $inc: {
            balance: check.value,
            totalEarned: check.value,
            lifetimeEarned: check.value,
          },
          $set: { username: toUsername },
        },
        { upsert: true, new: true, session }
      );

      await Transaction.create(
        [
          {
            transactionId: newTxId(),
            guildId,
            userId: fromUserId,
            senderId: fromUserId,
            recipientId: toUserId,
            type: 'transfer_sent',
            amount: -check.value,
            balanceBefore: sender.balance + check.value,
            balanceAfter: sender.balance,
            status: 'completed',
            idempotencyKey: idempotencyKey ? `${idempotencyKey}:send` : undefined,
            description: `Sent to ${toUsername}`,
            relatedUserId: toUserId,
          },
          {
            transactionId: newTxId(),
            guildId,
            userId: toUserId,
            senderId: fromUserId,
            recipientId: toUserId,
            type: 'transfer_received',
            amount: check.value,
            balanceBefore: receiver.balance - check.value,
            balanceAfter: receiver.balance,
            status: 'completed',
            idempotencyKey: idempotencyKey ? `${idempotencyKey}:recv` : undefined,
            description: `Received from ${fromUsername}`,
            relatedUserId: fromUserId,
          },
        ],
        { session }
      );

      result = { duplicate: false, sender, receiver, amount: check.value };
    });
    return result;
  } finally {
    await session.endSession();
  }
}

/**
 * Daily reward with streak tracking and streak bonus.
 */
export async function claimDailyWithStreak(guildId, userId, username, now = Date.now()) {
  const wallet = await getOrCreateWallet(guildId, userId, username);
  const lastClaim = wallet.lastDailyClaim || wallet.lastDaily;

  if (lastClaim && now - lastClaim.getTime() < ECONOMY_DEFAULTS.DAILY_COOLDOWN_MS) {
    const remaining = ECONOMY_DEFAULTS.DAILY_COOLDOWN_MS - (now - lastClaim.getTime());
    throw new Error(`COOLDOWN:${remaining}`);
  }

  // Continue streak if claimed within 48h, otherwise reset to 1
  const withinStreakWindow = lastClaim && now - lastClaim.getTime() <= 48 * 60 * 60 * 1000;
  const streak = withinStreakWindow ? (wallet.dailyStreak || 0) + 1 : 1;
  const bonus = Math.min(
    (streak - 1) * ECONOMY_DEFAULTS.DAILY_STREAK_BONUS,
    ECONOMY_DEFAULTS.DAILY_MAX_STREAK_BONUS
  );
  const amount = ECONOMY_DEFAULTS.DAILY_BASE + bonus;

  const balanceBefore = wallet.balance;
  wallet.balance += amount;
  wallet.totalEarned += amount;
  wallet.lifetimeEarned += amount;
  wallet.dailyStreak = streak;
  wallet.lastDaily = new Date(now);
  wallet.lastDailyClaim = new Date(now);
  await wallet.save();

  await Transaction.create({
    transactionId: newTxId(),
    guildId,
    userId,
    recipientId: userId,
    type: 'daily',
    amount,
    balanceBefore,
    balanceAfter: wallet.balance,
    status: 'completed',
    description: `Daily reward (Day ${streak} streak)`,
  });

  await Player.updateOne(
    { guildId, userId },
    { $set: { coins: wallet.balance, dailyStreak: streak, lastDailyClaim: wallet.lastDailyClaim } }
  ).catch(() => {});

  return { amount, bonus, streak, balance: wallet.balance };
}

/**
 * Random work reward with scenario text.
 */
export async function claimWorkScenario(guildId, userId, username, now = Date.now(), rng = Math.random) {
  const wallet = await getOrCreateWallet(guildId, userId, username);
  if (wallet.lastWork && now - wallet.lastWork.getTime() < ECONOMY_DEFAULTS.WORK_COOLDOWN_MS) {
    const remaining = ECONOMY_DEFAULTS.WORK_COOLDOWN_MS - (now - wallet.lastWork.getTime());
    throw new Error(`COOLDOWN:${remaining}`);
  }

  const amount =
    Math.floor(rng() * (ECONOMY_DEFAULTS.WORK_MAX - ECONOMY_DEFAULTS.WORK_MIN + 1)) +
    ECONOMY_DEFAULTS.WORK_MIN;
  const scenario = WORK_SCENARIOS[Math.floor(rng() * WORK_SCENARIOS.length)];

  const balanceBefore = wallet.balance;
  wallet.balance += amount;
  wallet.totalEarned += amount;
  wallet.lifetimeEarned += amount;
  wallet.lastWork = new Date(now);
  await wallet.save();

  await Transaction.create({
    transactionId: newTxId(),
    guildId,
    userId,
    recipientId: userId,
    type: 'work',
    amount,
    balanceBefore,
    balanceAfter: wallet.balance,
    status: 'completed',
    description: `Worked: ${scenario}`,
  });

  return { amount, scenario, balance: wallet.balance };
}

/**
 * Purchases an item from the authoritative SHOP_CATALOG atomically.
 */
export async function purchaseShopItem({ guildId, userId, username, itemId, quantity = 1 }) {
  const item = SHOP_CATALOG.find((i) => i.id === itemId && i.available);
  if (!item) throw new Error('Item not found or unavailable.');

  const qtyCheck = validatePositiveAmount(quantity, 20);
  if (!qtyCheck.valid) throw new Error(qtyCheck.error);

  const totalCost = item.price * qtyCheck.value;
  await getOrCreateWallet(guildId, userId, username);

  const { wallet, transaction } = await debitCoins({
    guildId,
    userId,
    amount: totalCost,
    type: 'shop_purchase',
    description: `Purchased ${qtyCheck.value}x ${item.name}`,
  });

  const existing = wallet.inventory.find((entry) => entry.itemId === item.id);
  if (existing) {
    existing.quantity += qtyCheck.value;
  } else {
    wallet.inventory.push({
      itemId: item.id,
      name: item.name,
      description: item.description,
      quantity: qtyCheck.value,
      purchasedAt: new Date(),
    });
  }
  wallet.markModified('inventory');
  await wallet.save();

  return { item, quantity: qtyCheck.value, totalCost, wallet, transaction };
}

export async function getTransactionHistory(guildId, userId, limit = 15) {
  return Transaction.find({ guildId, userId })
    .sort({ createdAt: -1 })
    .limit(Math.min(limit, 50))
    .lean();
}
