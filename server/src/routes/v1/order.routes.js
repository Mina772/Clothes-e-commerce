'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/order.controller');
const payCtrl = require('../../controllers/payment.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const schema = require('../../validations/order.validation');
const { ROLES } = require('../../config/rbac');

router.use(authenticate);

// Admin/Manager
router.get('/admin/all', authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.listAllOrders);
router.patch('/:id/status', authorize(ROLES.ADMIN, ROLES.MANAGER), validate(schema.updateOrderStatus), ctrl.updateOrderStatus);

// Customer
router.post('/', validate(schema.createOrder), ctrl.createOrder);
router.get('/', ctrl.myOrders);
router.get('/:id', ctrl.getOrder);
router.post('/:id/cancel', ctrl.cancelOrder);

// Payments
router.post('/:id/pay/stripe-intent', payCtrl.createStripeIntent);
router.post('/:id/pay/confirm', payCtrl.confirmPayment);

module.exports = router;
