'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const logger = require('./utils/logger');
const { apiLimiter } = require('./middleware/rateLimiter');
const sanitize = require('./middleware/sanitize');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/error');
const v1Routes = require('./routes/v1');

const app = express();

// Trust proxy (needed for correct client IP behind load balancers / Nginx)
app.set('trust proxy', 1);

// Security headers
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS with credentials for cookie-based auth
const allowedOrigins = env.clientUrl.split(',').map((s) => s.trim());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }),
);

// Body & cookie parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.cookie.secret));

// Data sanitization
app.use(sanitize.mongoSanitize());
app.use(sanitize.xssClean());
app.use(sanitize.hpp());

// Performance
app.use(compression());

// Request logging
if (!env.isTest) {
  app.use(morgan(env.isProd ? 'combined' : 'dev', { stream: { write: (m) => logger.info(m.trim()) } }));
}

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok', uptime: process.uptime(), env: env.nodeEnv });
});

// Rate limiting + API routes
app.use(env.apiPrefix, apiLimiter, v1Routes);

// 404 + centralized error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
