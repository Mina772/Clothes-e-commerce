'use strict';

/**
 * Wraps an async route handler and forwards rejections to Express error middleware.
 * @param {Function} fn
 * @returns {Function}
 */
module.exports = function catchAsync(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
