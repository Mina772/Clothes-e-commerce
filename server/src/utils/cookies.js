'use strict';

const env = require('../config/env');

const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days
const ACCESS_MAX_AGE = 15 * 60 * 1000; // 15 minutes

const baseOptions = {
  httpOnly: true,
  secure: env.cookie.secure || env.isProd,
  sameSite: env.isProd ? 'strict' : 'lax',
  path: '/',
};

function setAuthCookies(res, { accessToken, refreshToken }) {
  if (accessToken) {
    res.cookie('accessToken', accessToken, { ...baseOptions, maxAge: ACCESS_MAX_AGE });
  }
  if (refreshToken) {
    res.cookie('refreshToken', refreshToken, { ...baseOptions, maxAge: REFRESH_MAX_AGE });
  }
}

function clearAuthCookies(res) {
  res.clearCookie('accessToken', baseOptions);
  res.clearCookie('refreshToken', baseOptions);
}

module.exports = { setAuthCookies, clearAuthCookies };
