'use strict';

const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/products', require('./product.routes'));
router.use('/categories', require('./category.routes'));
router.use('/brands', require('./brand.routes'));
router.use('/cart', require('./cart.routes'));
router.use('/orders', require('./order.routes'));
router.use('/coupons', require('./coupon.routes'));
router.use('/reviews', require('./review.routes'));
router.use('/wishlist', require('./wishlist.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/admin', require('./admin.routes'));

router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Fashion Store API v1',
    endpoints: [
      'auth', 'users', 'products', 'categories', 'brands', 'cart',
      'orders', 'coupons', 'reviews', 'wishlist', 'notifications', 'admin',
    ],
  });
});

module.exports = router;
