'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/coupon.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const schema = require('../../validations/misc.validation');
const { ROLES } = require('../../config/rbac');

router.use(authenticate);

router.post('/validate', ctrl.validateCoupon);

router.get('/', authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.listCoupons);
router.post('/', authorize(ROLES.ADMIN, ROLES.MANAGER), validate(schema.createCoupon), ctrl.createCoupon);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.updateCoupon);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.deleteCoupon);

module.exports = router;
