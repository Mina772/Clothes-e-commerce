'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/admin.controller');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const { ROLES } = require('../../config/rbac');

router.use(authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER));

router.get('/dashboard', ctrl.dashboard);
router.get('/analytics/sales', ctrl.salesAnalytics);
router.get('/analytics/top-products', ctrl.topProducts);

module.exports = router;
