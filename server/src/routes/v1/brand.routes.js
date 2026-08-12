'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/brand.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const schema = require('../../validations/misc.validation');
const { ROLES } = require('../../config/rbac');

router.get('/', ctrl.listBrands);
router.get('/:idOrSlug', ctrl.getBrand);

router.post('/', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), validate(schema.createBrand), ctrl.createBrand);
router.patch('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.updateBrand);
router.delete('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.deleteBrand);

module.exports = router;
