'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/token');
const User = require('../models/User');

/**
 * Authenticate a request using a Bearer access token (or accessToken cookie).
 * Attaches the sanitized user document to req.user.
 */
const authenticate = catchAsync(async (req, res, next) => {
  let token;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    token = header.split(' ')[1];
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw ApiError.unauthorized('Authentication required');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  const user = await User.findById(decoded.sub).select('+passwordChangedAt');
  if (!user) throw ApiError.unauthorized('User no longer exists');
  if (!user.isActive) throw ApiError.forbidden('Account is disabled');

  if (user.passwordChangedAfter(decoded.iat)) {
    throw ApiError.unauthorized('Password recently changed, please log in again');
  }

  req.user = user;
  next();
});

/**
 * Optional authentication — attaches req.user when a valid token is present,
 * but never blocks the request. Useful for personalized public endpoints.
 */
const optionalAuth = catchAsync(async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header && header.startsWith('Bearer ')
    ? header.split(' ')[1]
    : req.cookies && req.cookies.accessToken;
  if (!token) return next();
  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive) req.user = user;
  } catch (err) {
    // ignore invalid token for optional auth
  }
  return next();
});

module.exports = { authenticate, optionalAuth };
