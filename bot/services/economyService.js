import mongoose from 'mongoose';
import Economy from '../../database/models/Economy.js';
import Transaction from '../../database/models/Transaction.js';
import { getGuildSettings } from './guildService.js';
import { incrementStat } from './guildService.js';
import logger from '../utils/logger.js';

/**
 * Gets or creates an Economy document for a user in a guild.
 */
export async function getOrCreateWallet(userId, guildId, username) {
  const settings = await getGuildSettings(guildId);
  const startingBalance = settings.economy?.startingBalance ?? 100;

  let wallet = await Economy.findOne({ userId, guildId });
  if (!wallet) {
    wallet = await Economy.create({ userId, guildId, username, balance: startingBalance });
  } else if (wallet.username !== username) {
    wallet.username = username;
    await wallet.save();
  }
  return wallet;
}

/**
 * Atomically transfer coins between two users in the same guild.
 * Prevents double spending via MongoDB transactions.
 */
export async function transferCoins(fromUserId, toUserId, guildId, amount, fromUsername, toUsername) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const sender = await Economy.findOne({ userId: fromUserId, guildId }).session(session);
    if (!sender || sender.balance < amount) {
      await session.abortTransaction();
      throw new Error('Insufficient balance');
    }

    sender.balance -= amount;
    sender.totalSpent += amount;
    await sender.save({ session });

    const receiver = await Economy.findOneAndUpdate(
      { userId: toUserId, guildId },
      { $inc: { balance: amount, totalEarned: amount }, $set: { username: toUsername } },
      { upsert: true, new: true, session }
    );

    await Transaction.create(
      [
        {
          guildId, userId: fromUserId, type: 'transfer_sent',
          amount: -amount, balanceBefore: sender.balance + amount,
          balanceAfter: sender.balance, description: `Transfer to ${toUsername}`,
          relatedUserId: toUserId,
        },
        {
          guildId, userId: toUserId, type: 'transfer_received',
          amount, balanceBefore: receiver.balance - amount,
          balanceAfter: receiver.balance, description: `Transfer from ${fromUsername}`,
          relatedUserId: fromUserId,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return { sender, receiver };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * Awards coins to a user and records a transaction.
 */
export async function awardCoins(userId, guildId, username, amount, type, description = '') {
  if (amount <= 0) return;

  const wallet = await Economy.findOneAndUpdate(
    { userId, guildId },
    {
      $inc: { balance: amount, totalEarned: amount },
      $set: { username },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true, new: true }
  );

  await Transaction.create({
    guildId, userId, type, amount,
    balanceBefore: wallet.balance - amount,
    balanceAfter: wallet.balance,
    description,
  });

  await incrementStat(guildId, 'totalCoinsDistributed', amount);
  return wallet;
}

/**
 * Deducts coins from a user and records a transaction.
 */
export async function deductCoins(userId, guildId, username, amount, type, description = '') {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await Economy.findOne({ userId, guildId }).session(session);
    if (!wallet || wallet.balance < amount) {
      await session.abortTransaction();
      throw new Error('Insufficient balance');
    }

    const balanceBefore = wallet.balance;
    wallet.balance -= amount;
    wallet.totalSpent += amount;
    await wallet.save({ session });

    await Transaction.create(
      [{ guildId, userId, type, amount: -amount, balanceBefore, balanceAfter: wallet.balance, description }],
      { session }
    );

    await session.commitTransaction();
    return wallet;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

/**
 * Processes a daily reward for a user.
 */
export async function claimDaily(userId, guildId, username) {
  const settings = await getGuildSettings(guildId);
  const { dailyMin = 100, dailyMax = 300 } = settings.economy || {};

  const wallet = await getOrCreateWallet(userId, guildId, username);
  const now = Date.now();
  const cooldownMs = 20 * 60 * 60 * 1000; // 20 hours

  if (wallet.lastDaily && now - wallet.lastDaily.getTime() < cooldownMs) {
    const remaining = cooldownMs - (now - wallet.lastDaily.getTime());
    throw new Error(`COOLDOWN:${remaining}`);
  }

  const amount = Math.floor(Math.random() * (dailyMax - dailyMin + 1)) + dailyMin;

  wallet.balance += amount;
  wallet.totalEarned += amount;
  wallet.lastDaily = new Date();
  await wallet.save();

  await Transaction.create({
    guildId, userId, type: 'daily', amount,
    balanceBefore: wallet.balance - amount,
    balanceAfter: wallet.balance,
    description: 'Daily reward',
  });

  await incrementStat(guildId, 'totalCoinsDistributed', amount);
  return { amount, balance: wallet.balance };
}

/**
 * Processes a weekly reward for a user.
 */
export async function claimWeekly(userId, guildId, username) {
  const settings = await getGuildSettings(guildId);
  const { weeklyMin = 500, weeklyMax = 1500 } = settings.economy || {};

  const wallet = await getOrCreateWallet(userId, guildId, username);
  const now = Date.now();
  const cooldownMs = 164 * 60 * 60 * 1000;

  if (wallet.lastWeekly && now - wallet.lastWeekly.getTime() < cooldownMs) {
    const remaining = cooldownMs - (now - wallet.lastWeekly.getTime());
    throw new Error(`COOLDOWN:${remaining}`);
  }

  const amount = Math.floor(Math.random() * (weeklyMax - weeklyMin + 1)) + weeklyMin;

  wallet.balance += amount;
  wallet.totalEarned += amount;
  wallet.lastWeekly = new Date();
  await wallet.save();

  await Transaction.create({
    guildId, userId, type: 'weekly', amount,
    balanceBefore: wallet.balance - amount,
    balanceAfter: wallet.balance,
    description: 'Weekly reward',
  });

  await incrementStat(guildId, 'totalCoinsDistributed', amount);
  return { amount, balance: wallet.balance };
}

/**
 * Processes a work command for a user.
 */
export async function claimWork(userId, guildId, username) {
  const settings = await getGuildSettings(guildId);
  const { workMin = 50, workMax = 200, workCooldownHours = 4 } = settings.economy || {};

  const wallet = await getOrCreateWallet(userId, guildId, username);
  const now = Date.now();
  const cooldownMs = workCooldownHours * 60 * 60 * 1000;

  if (wallet.lastWork && now - wallet.lastWork.getTime() < cooldownMs) {
    const remaining = cooldownMs - (now - wallet.lastWork.getTime());
    throw new Error(`COOLDOWN:${remaining}`);
  }

  const amount = Math.floor(Math.random() * (workMax - workMin + 1)) + workMin;

  wallet.balance += amount;
  wallet.totalEarned += amount;
  wallet.lastWork = new Date();
  await wallet.save();

  await Transaction.create({
    guildId, userId, type: 'work', amount,
    balanceBefore: wallet.balance - amount,
    balanceAfter: wallet.balance,
    description: 'Work reward',
  });

  await incrementStat(guildId, 'totalCoinsDistributed', amount);
  return { amount, balance: wallet.balance };
}

/**
 * Gets the economy leaderboard for a guild.
 */
export async function getEconomyLeaderboard(guildId, limit = 10, skip = 0) {
  return Economy.find({ guildId }).sort({ balance: -1 }).skip(skip).limit(limit).lean();
}
