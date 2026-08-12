'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/cart.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const schema = require('../../validations/cart.validation');

router.use(authenticate);

router.get('/', ctrl.getCart);
router.post('/items', validate(schema.addItem), ctrl.addItem);
router.patch('/items/:itemId', validate(schema.updateItem), ctrl.updateItem);
router.delete('/items/:itemId', ctrl.removeItem);
router.delete('/', ctrl.clearCart);
router.post('/coupon', validate(schema.applyCoupon), ctrl.applyCoupon);
router.delete('/coupon', ctrl.removeCoupon);

module.exports = router;
