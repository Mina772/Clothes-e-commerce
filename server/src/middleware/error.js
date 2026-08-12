'use strict';

const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const env = require('../config/env');

/**
 * Normalizes known driver/library errors into ApiError instances.
 */
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  }
  // Mongoose validation
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return ApiError.badRequest('Validation failed', details);
  }
  // Mongo duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || { field: '' })[0];
    return ApiError.conflict(`Duplicate value for field: ${field}`);
  }
  // JWT
  if (err.name === 'JsonWebTokenError') return ApiError.unauthorized('Invalid token');
  if (err.name === 'TokenExpiredError') return ApiError.unauthorized('Token expired');
  // Multer
  if (err.name === 'MulterError') return ApiError.badRequest(err.message);

  return new ApiError(err.statusCode || 500, err.message || 'Internal Server Error', undefined, false);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const error = normalizeError(err);

  if (!error.isOperational || error.statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -> ${error.statusCode} ${error.message}`, {
      stack: env.isProd ? undefined : error.stack,
    });
  }

  const body = {
    success: false,
    status: error.status,
    message: error.message,
  };
  if (error.details) body.details = error.details;
  if (!env.isProd && error.statusCode >= 500) body.stack = error.stack;

  res.status(error.statusCode).json(body);
}

module.exports = errorHandler;
