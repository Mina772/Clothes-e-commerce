'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/ApiResponse');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

function serialize(cart) {
  const obj = cart.toJSON();
  const discount = cart.coupon ? cart.coupon.discount || 0 : 0;
  obj.discount = discount;
  obj.total = Math.max(0, Math.round((obj.subtotal - discount) * 100) / 100);
  return obj;
}

/** GET /cart */
const getCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  return success(res, { message: 'Cart fetched', data: serialize(cart) });
});

/** POST /cart/items */
const addItem = catchAsync(async (req, res) => {
  const { productId, variantId, quantity } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isPublished) throw ApiError.notFound('Product not available');

  const variant = product.variants.id(variantId);
  if (!variant || !variant.isActive) throw ApiError.notFound('Selected variant is not available');
  if (variant.stock < quantity) throw ApiError.badRequest(`Only ${variant.stock} left in stock`);

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find(
    (i) => String(i.product) === String(productId) && String(i.variantId) === String(variantId),
  );

  const unitPrice = product.discountPercent
    ? Math.round(variant.price * (1 - product.discountPercent / 100) * 100) / 100
    : variant.price;

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (variant.stock < newQty) throw ApiError.badRequest(`Only ${variant.stock} left in stock`);
    existing.quantity = newQty;
    existing.price = unitPrice;
  } else {
    cart.items.push({
      product: product._id,
      variantId: variant._id,
      sku: variant.sku,
      title: product.title,
      image: (product.images[0] && product.images[0].url) || variant.image || '',
      size: variant.size,
      color: variant.color,
      price: unitPrice,
      quantity,
    });
  }
  await cart.save();
  return success(res, { statusCode: 201, message: 'Item added to cart', data: serialize(cart) });
});

/** PATCH /cart/items/:itemId */
const updateItem = catchAsync(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw ApiError.notFound('Cart item not found');

  const product = await Product.findById(item.product);
  const variant = product && product.variants.id(item.variantId);
  if (!variant) throw ApiError.notFound('Variant no longer available');
  if (variant.stock < quantity) throw ApiError.badRequest(`Only ${variant.stock} left in stock`);

  item.quantity = quantity;
  await cart.save();
  return success(res, { message: 'Cart updated', data: serialize(cart) });
});

/** DELETE /cart/items/:itemId */
const removeItem = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw ApiError.notFound('Cart item not found');
  item.deleteOne();
  await cart.save();
  return success(res, { message: 'Item removed', data: serialize(cart) });
});

/** DELETE /cart */
const clearCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.coupon = { code: null, discount: 0 };
  await cart.save();
  return success(res, { message: 'Cart cleared', data: serialize(cart) });
});

/** POST /cart/coupon */
const applyCoupon = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  if (!cart.items.length) throw ApiError.badRequest('Cart is empty');

  const coupon = await Coupon.findOne({ code: req.body.code });
  if (!coupon) throw ApiError.notFound('Invalid coupon code');

  const result = coupon.evaluate(cart.subtotal, req.user._id);
  if (!result.valid) throw ApiError.badRequest(result.reason);

  cart.coupon = { code: coupon.code, discount: result.discount };
  await cart.save();
  return success(res, { message: 'Coupon applied', data: serialize(cart) });
});

/** DELETE /cart/coupon */
const removeCoupon = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.coupon = { code: null, discount: 0 };
  await cart.save();
  return success(res, { message: 'Coupon removed', data: serialize(cart) });
});

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  applyCoupon,
  removeCoupon,
};
