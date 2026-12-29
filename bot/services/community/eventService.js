// ============================================================
// RAVIX — Server Event Management Service
// ============================================================

import { v4 as uuidv4 } from 'uuid';
import ServerEvent from '../../../database/models/ServerEvent.js';
import { scheduleJob, cancelJob } from '../jobs/schedulerService.js';

export async function createServerEvent({
  guildId,
  channelId,
  creatorId,
  title,
  description = '',
  scheduledAt,
  timezone = 'UTC',
}) {
  const when = new Date(scheduledAt);
  if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
    throw new Error('Event date/time must be a valid future timestamp.');
  }

  const eventId = `evt_${uuidv4().slice(0, 10)}`;
  const event = await ServerEvent.create({
    eventId,
    guildId,
    channelId,
    creatorId,
    title: String(title).trim().slice(0, 150),
    description: String(description).trim().slice(0, 1500),
    scheduledAt: when,
    timezone,
    participants: [creatorId],
    status: 'scheduled',
  });

  // Schedule reminder 15 minutes before (or immediately if closer than 15m)
  const reminderTime = new Date(Math.max(Date.now() + 5000, when.getTime() - 15 * 60_000));
  await scheduleJob({
    jobId: `event_reminder:${eventId}`,
    guildId,
    type: 'event_reminder',
    runAt: reminderTime,
    payload: { eventId, channelId, title: event.title, scheduledAt: when.toISOString() },
  });

  return event;
}

export async function listUpcomingEvents(guildId, limit = 10) {
  return ServerEvent.find({
    guildId,
    status: 'scheduled',
    scheduledAt: { $gte: new Date() },
  })
    .sort({ scheduledAt: 1 })
    .limit(Math.min(limit, 25))
    .lean();
}

export async function cancelServerEvent(guildId, eventId) {
  const event = await ServerEvent.findOneAndUpdate(
    { guildId, eventId, status: 'scheduled' },
    { $set: { status: 'cancelled' } },
    { new: true }
  );
  if (event) {
    await cancelJob(`event_reminder:${eventId}`).catch(() => {});
  }
  return event;
}
