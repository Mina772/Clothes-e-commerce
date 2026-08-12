'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/product.controller');
const reviewCtrl = require('../../controllers/review.controller');
const validate = require('../../middleware/validate');
const { authenticate, optionalAuth } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const upload = require('../../middleware/upload');
const schema = require('../../validations/product.validation');
const { ROLES } = require('../../config/rbac');

// Public
router.get('/', optionalAuth, ctrl.listProducts);
router.get('/featured', ctrl.featuredProducts);
router.get('/:productId/reviews', reviewCtrl.listProductReviews);
router.get('/:idOrSlug', ctrl.getProduct);

// Admin / Manager
router.post('/', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), validate(schema.createProduct), ctrl.createProduct);
router.patch('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), validate(schema.updateProduct), ctrl.updateProduct);
router.delete('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.MANAGER), ctrl.deleteProduct);
router.post(
  '/:id/images',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.MANAGER),
  upload.array('images', 8),
  ctrl.uploadProductImages,
);

module.exports = router;
