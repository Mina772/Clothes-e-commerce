'use strict';

/**
 * Minimal dependency-free structured logger.
 * Keeps output JSON-friendly in production and readable in development.
 */
const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

function log(level, message, meta) {
  if (levels[level] > levels[currentLevel]) return;
  const time = new Date().toISOString();
  if (process.env.NODE_ENV === 'production') {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify({ time, level, message, ...(meta || {}) }));
  } else {
    const tag = level.toUpperCase().padEnd(5);
    // eslint-disable-next-line no-console
    console.log(`[${time}] ${tag} ${message}`, meta || '');
  }
}

module.exports = {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
};
