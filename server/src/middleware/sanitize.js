'use strict';

const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const xss = require('xss');

/**
 * Recursively sanitize strings in an object to strip XSS payloads.
 */
function deepXss(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  Object.keys(obj).forEach((key) => {
    const value = obj[key];
    if (typeof value === 'string') {
      obj[key] = xss(value);
    } else if (typeof value === 'object') {
      deepXss(value);
    }
  });
  return obj;
}

function xssClean() {
  return (req, res, next) => {
    if (req.body) deepXss(req.body);
    if (req.params) deepXss(req.params);
    next();
  };
}

module.exports = {
  mongoSanitize: () => mongoSanitize({ replaceWith: '_' }),
  hpp: () => hpp({ whitelist: ['sort', 'fields', 'tags', 'collections', 'size', 'color'] }),
  xssClean,
};
