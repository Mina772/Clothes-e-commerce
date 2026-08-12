'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/auth.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { authLimiter } = require('../../middleware/rateLimiter');
const schema = require('../../validations/auth.validation');

router.post('/register', authLimiter, validate(schema.register), ctrl.register);
router.post('/login', authLimiter, validate(schema.login), ctrl.login);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.post('/verify-email', validate(schema.verifyEmail), ctrl.verifyEmail);
router.post('/forgot-password', authLimiter, validate(schema.forgotPassword), ctrl.forgotPassword);
router.post('/reset-password', validate(schema.resetPassword), ctrl.resetPassword);

router.get('/me', authenticate, ctrl.me);
router.post('/change-password', authenticate, validate(schema.changePassword), ctrl.changePassword);

module.exports = router;
