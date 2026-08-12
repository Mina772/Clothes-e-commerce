'use strict';

const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Token utilities for access, refresh, email-verification and password-reset tokens.
 */
function signAccessToken(payload) {
  return jwt.sign(payload, env.jwt.accessSecret, { expiresIn: env.jwt.accessExpires });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpires });
}

function signVerifyToken(payload) {
  return jwt.sign(payload, env.jwt.verifySecret, { expiresIn: '1d' });
}

function signResetToken(payload) {
  return jwt.sign(payload, env.jwt.resetSecret, { expiresIn: '15m' });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.accessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwt.refreshSecret);
}

function verifyVerifyToken(token) {
  return jwt.verify(token, env.jwt.verifySecret);
}

function verifyResetToken(token) {
  return jwt.verify(token, env.jwt.resetSecret);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  signVerifyToken,
  signResetToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifyVerifyToken,
  verifyResetToken,
};
