// ============================================================
// RAVIX — Dynamic Event Handler Loader
// ============================================================

import { readdirSync, statSync } from 'fs';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_EVENTS_DIR = path.join(__dirname, '../events');

/**
 * Validates that an event module exports { name, execute }.
 */
export function validateEventModule(event, filePath = 'unknown') {
  const errors = [];

  if (!event || typeof event !== 'object') {
    return { valid: false, errors: [`${filePath}: event must export a default object`] };
  }
  if (!event.name || typeof event.name !== 'string') {
    errors.push(`${filePath}: missing valid string "name"`);
  }
  if (typeof event.execute !== 'function') {
    errors.push(`${filePath}: missing "execute" function`);
  }
  if (event.once !== undefined && typeof event.once !== 'boolean') {
    errors.push(`${filePath}: optional "once" must be a boolean`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Automatically loads event modules, supports once/on, prevents duplicate registration,
 * and wraps execution with structured error handling.
 */
export async function loadEvents(client, eventsDir = DEFAULT_EVENTS_DIR) {
  if (!client.loadedEvents) {
    client.loadedEvents = new Set();
  }

  if (!statSync(eventsDir, { throwIfNoEntry: false })?.isDirectory()) {
    logger.warn({ eventsDir }, 'Events directory not found');
    return { loaded: [], rejected: [], duplicates: [] };
  }

  const files = readdirSync(eventsDir)
    .filter((f) => f.endsWith('.js'))
    .sort();

  const loaded = [];
  const rejected = [];
  const duplicates = [];

  for (const file of files) {
    const filePath = path.join(eventsDir, file);
    try {
      const mod = await import(pathToFileURL(filePath).href);
      const event = mod.default;
      const validation = validateEventModule(event, filePath);

      if (!validation.valid) {
        logger.warn({ filePath, errors: validation.errors }, 'Skipping invalid event module');
        rejected.push({ filePath, errors: validation.errors });
        continue;
      }

      const registrationKey = `${event.name}:${event.once ? 'once' : 'on'}`;
      if (client.loadedEvents.has(registrationKey)) {
        logger.warn({ event: event.name, filePath }, 'Duplicate event registration prevented');
        duplicates.push({ name: event.name, filePath });
        continue;
      }

      const wrappedListener = async (...args) => {
        try {
          await event.execute(...args, client);
        } catch (err) {
          logger.error(
            { event: event.name, err: err.message, stack: err.stack },
            'Unhandled error inside event listener'
          );
        }
      };

      if (event.once) {
        client.once(event.name, wrappedListener);
      } else {
        client.on(event.name, wrappedListener);
      }

      client.loadedEvents.add(registrationKey);
      loaded.push(event.name);
      logger.debug({ event: event.name, once: Boolean(event.once) }, 'Loaded event listener');
    } catch (err) {
      logger.error({ filePath, err: err.message }, 'Failed to load event module');
      rejected.push({ filePath, errors: [err.message] });
    }
  }

  logger.info(
    { loadedCount: loaded.length, rejectedCount: rejected.length, duplicateCount: duplicates.length },
    'Event loading complete'
  );

  return { loaded, rejected, duplicates };
}
