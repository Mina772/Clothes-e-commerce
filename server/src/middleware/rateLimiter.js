'use strict';

const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const json = (message) => ({ success: false, status: 'fail', message });

/** Global API limiter. */
const apiLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: json('Too many requests, please try again later'),
});

/** Strict limiter for authentication endpoints to mitigate brute-force. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProd ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: json('Too many authentication attempts, please try again later'),
});

module.exports = { apiLimiter, authLimiter };
