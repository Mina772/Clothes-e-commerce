'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/category.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const schema = require('../../validations/misc.validation');
const { ROLES } = require('../../config/rbac');

router.get('/', ctrl.listCategories);
router.get('/:idOrSlug', ctrl.getCategory);

router.post('/', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), validate(schema.createCategory), ctrl.createCategory);
router.patch('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.updateCategory);
router.delete('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.deleteCategory);

module.exports = router;
