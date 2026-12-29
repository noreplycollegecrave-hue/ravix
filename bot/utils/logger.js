// ============================================================
// RAVIX — Structured Logger (Pino + Pretty Dev Console)
// ============================================================

import pino from 'pino';
import { Writable } from 'stream';

const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';

const level =
  process.env.LOG_LEVEL ||
  (isTest ? 'silent' : isProduction ? 'info' : 'info');

const REDACTED_PATHS = [
  'token',
  'DISCORD_TOKEN',
  'MONGODB_URI',
  'SESSION_SECRET',
  'DISCORD_CLIENT_SECRET',
  'password',
  'authorization',
  'headers.authorization',
  '*.token',
  '*.password',
  '*.secret',
  '*.authorization',
];

const ANSI = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  purple: '\x1b[38;2;139;92;246m',   // #8B5CF6
  lavender: '\x1b[38;2;196;181;253m', // #C4B5FD
  cyan: '\x1b[38;2;34;211;238m',      // #22D3EE
  pink: '\x1b[38;2;244;114;182m',     // #F472B6
  red: '\x1b[38;2;239;68;68m',        // #EF4444
  gray: '\x1b[38;2;148;163;184m',
};

const LEVEL_BADGES = {
  trace: `${ANSI.gray}TRACE${ANSI.reset}`,
  debug: `${ANSI.lavender}DEBUG${ANSI.reset}`,
  info: `${ANSI.cyan} INFO${ANSI.reset}`,
  warn: `${ANSI.pink} WARN${ANSI.reset}`,
  error: `${ANSI.red}ERROR${ANSI.reset}`,
  fatal: `${ANSI.bold}${ANSI.red}FATAL${ANSI.reset}`,
};

const IGNORED_KEYS = new Set(['level', 'time', 'pid', 'hostname', 'name', 'msg', 'service']);

function createPrettyStream() {
  return new Writable({
    write(chunk, _encoding, callback) {
      const line = chunk.toString().trim();
      if (!line) {
        callback();
        return;
      }

      try {
        const entry = JSON.parse(line);
        const date = entry.time ? new Date(entry.time) : new Date();
        const timeStr = date.toTimeString().slice(0, 8);
        const badge = LEVEL_BADGES[entry.level] ?? String(entry.level || 'INFO').toUpperCase();
        const msg = entry.msg ?? '';

        const metaParts = [];
        for (const [key, value] of Object.entries(entry)) {
          if (IGNORED_KEYS.has(key)) continue;
          const formatted = typeof value === 'object' ? JSON.stringify(value) : String(value);
          metaParts.push(`${ANSI.gray}${key}=${ANSI.reset}${ANSI.lavender}${formatted}${ANSI.reset}`);
        }

        const metaStr = metaParts.length > 0 ? `  ${metaParts.join(' ')}` : '';
        process.stdout.write(
          `${ANSI.dim}${timeStr}${ANSI.reset}  ${ANSI.bold}${ANSI.purple}🦊 RAVIX${ANSI.reset}  ${badge}  ${msg}${metaStr}\n`
        );
      } catch {
        process.stdout.write(`${line}\n`);
      }

      callback();
    },
  });
}

const pinoOptions = {
  name: 'ravix',
  level,
  base: isProduction ? { service: 'ravix-bot' } : undefined,
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: REDACTED_PATHS,
    censor: '[REDACTED]',
  },
  formatters: {
    level(label) {
      return { level: label };
    },
  },
};

const logger = isProduction || isTest
  ? pino(pinoOptions)
  : pino(pinoOptions, createPrettyStream());

export function createChildLogger(bindings) {
  return logger.child(bindings);
}

export default logger;
