'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/wishlist.controller');
const { authenticate } = require('../../middleware/auth');

router.use(authenticate);

router.get('/', ctrl.getWishlist);
router.post('/:productId', ctrl.addToWishlist);
router.delete('/:productId', ctrl.removeFromWishlist);

module.exports = router;
