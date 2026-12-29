// ============================================================
// RAVIX — Persistent Background Job Scheduler (MongoDB-backed)
// ============================================================

import ScheduledJob from '../../../database/models/ScheduledJob.js';
import logger from '../../utils/logger.js';

const handlers = new Map();
let pollTimer = null;

export function registerJobHandler(type, handlerFn) {
  handlers.set(type, handlerFn);
}

/**
 * Schedules a persistent job idempotently by jobId.
 */
export async function scheduleJob({ jobId, guildId, type, runAt, payload = {}, maxAttempts = 3 }) {
  return ScheduledJob.findOneAndUpdate(
    { jobId },
    {
      $setOnInsert: {
        jobId,
        guildId,
        type,
        payload,
        runAt: new Date(runAt),
        status: 'pending',
        attempts: 0,
        maxAttempts,
      },
    },
    { upsert: true, new: true }
  );
}

export async function cancelJob(jobId) {
  return ScheduledJob.findOneAndUpdate(
    { jobId, status: 'pending' },
    { $set: { status: 'cancelled' } },
    { new: true }
  );
}

/**
 * Claims and executes due pending jobs atomically to prevent duplicate execution.
 */
export async function processDueJobs(client, { limit = 10, now = new Date() } = {}) {
  let processed = 0;

  for (let i = 0; i < limit; i++) {
    const job = await ScheduledJob.findOneAndUpdate(
      { status: 'pending', runAt: { $lte: now } },
      { $set: { status: 'processing' }, $inc: { attempts: 1 } },
      { sort: { runAt: 1 }, new: true }
    );

    if (!job) break;

    const handler = handlers.get(job.type);
    if (!handler) {
      job.status = 'failed';
      job.lastError = `No handler registered for job type "${job.type}"`;
      await job.save();
      continue;
    }

    try {
      await handler(job, client);
      job.status = 'completed';
      job.processedAt = new Date();
      job.lastError = null;
      await job.save();
      processed++;
    } catch (err) {
      job.lastError = err.message;
      job.status = job.attempts >= job.maxAttempts ? 'failed' : 'pending';
      if (job.status === 'pending') {
        // Exponential backoff retry
        job.runAt = new Date(Date.now() + job.attempts * 30_000);
      }
      await job.save();
      logger.error({ jobId: job.jobId, type: job.type, err: err.message }, 'Scheduled job execution failed');
    }
  }

  return processed;
}

export function startJobScheduler(client, intervalMs = 30_000) {
  if (pollTimer) return;
  processDueJobs(client).catch((err) =>
    logger.error({ err: err.message }, 'Initial scheduled job poll failed')
  );
  pollTimer = setInterval(() => {
    processDueJobs(client).catch((err) =>
      logger.error({ err: err.message }, 'Scheduled job poll failed')
    );
  }, intervalMs);
  if (typeof pollTimer.unref === 'function') {
    pollTimer.unref();
  }
}

export function stopJobScheduler() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}
