'use strict';

const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/ApiResponse');
const Wishlist = require('../models/Wishlist');

async function getOrCreate(userId) {
  let wl = await Wishlist.findOne({ user: userId });
  if (!wl) wl = await Wishlist.create({ user: userId, products: [] });
  return wl;
}

/** GET /wishlist */
const getWishlist = catchAsync(async (req, res) => {
  const wl = await getOrCreate(req.user._id);
  await wl.populate({ path: 'products', select: 'title slug basePrice discountPercent images ratingsAverage' });
  return success(res, { message: 'Wishlist fetched', data: wl.products });
});

/** POST /wishlist/:productId */
const addToWishlist = catchAsync(async (req, res) => {
  const wl = await getOrCreate(req.user._id);
  const id = req.params.productId;
  if (!wl.products.some((p) => String(p) === String(id))) {
    wl.products.push(id);
    await wl.save();
  }
  return success(res, { message: 'Added to wishlist', data: wl.products });
});

/** DELETE /wishlist/:productId */
const removeFromWishlist = catchAsync(async (req, res) => {
  const wl = await getOrCreate(req.user._id);
  wl.products = wl.products.filter((p) => String(p) !== String(req.params.productId));
  await wl.save();
  return success(res, { message: 'Removed from wishlist', data: wl.products });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
