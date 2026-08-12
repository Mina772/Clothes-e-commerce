'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Catch-all 404 handler for unmatched routes.
 */
module.exports = function notFound(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};
