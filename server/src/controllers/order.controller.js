'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success, paginate } = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');
const { sendEmail } = require('../utils/sendEmail');
const { orderConfirmationTemplate } = require('../utils/emailTemplates');

const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING = 9.99;
const TAX_RATE = 0.08;

/**
 * Atomically decrement stock for a variant only if enough is available.
 * Returns true on success.
 */
async function decrementStock(productId, variantId, qty) {
  const result = await Product.updateOne(
    { _id: productId, 'variants._id': variantId, 'variants.stock': { $gte: qty } },
    { $inc: { 'variants.$.stock': -qty, soldCount: qty } },
  );
  return result.modifiedCount === 1;
}

async function restoreStock(items) {
  await Promise.all(
    items.map((i) =>
      Product.updateOne(
        { _id: i.product, 'variants._id': i.variantId },
        { $inc: { 'variants.$.stock': i.quantity, soldCount: -i.quantity } },
      ),
    ),
  );
}

/** POST /orders  — checkout from the user's cart */
const createOrder = catchAsync(async (req, res) => {
  const { shippingAddress, paymentMethod, couponCode } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || !cart.items.length) throw ApiError.badRequest('Your cart is empty');

  const subtotal = cart.subtotal;

  // Re-validate coupon at checkout time
  let discount = 0;
  let appliedCoupon = null;
  const code = couponCode || (cart.coupon && cart.coupon.code);
  if (code) {
    const coupon = await Coupon.findOne({ code });
    if (!coupon) throw ApiError.badRequest('Invalid coupon');
    const evalResult = coupon.evaluate(subtotal, req.user._id);
    if (!evalResult.valid) throw ApiError.badRequest(evalResult.reason);
    discount = evalResult.discount;
    appliedCoupon = coupon;
  }

  const shipping = subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const tax = Math.round((subtotal - discount) * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal - discount + shipping + tax) * 100) / 100;

  // Reserve stock atomically, tracking what succeeded for rollback
  const reserved = [];
  for (const item of cart.items) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await decrementStock(item.product, item.variantId, item.quantity);
    if (!ok) {
      await restoreStock(reserved);
      throw ApiError.conflict(`Insufficient stock for "${item.title}" (${item.size}/${item.color})`);
    }
    reserved.push(item);
  }

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      items: cart.items.map((i) => ({
        product: i.product,
        variantId: i.variantId,
        sku: i.sku,
        title: i.title,
        image: i.image,
        size: i.size,
        color: i.color,
        price: i.price,
        quantity: i.quantity,
      })),
      shippingAddress,
      pricing: { subtotal, discount, shipping, tax, total },
      couponCode: appliedCoupon ? appliedCoupon.code : null,
      paymentMethod,
      paymentStatus: 'unpaid',
      status: 'pending',
    });
  } catch (err) {
    await restoreStock(reserved);
    throw err;
  }

  // Record coupon usage
  if (appliedCoupon) {
    appliedCoupon.usedCount += 1;
    appliedCoupon.usedBy.push(req.user._id);
    await appliedCoupon.save();
  }

  // Empty the cart
  cart.items = [];
  cart.coupon = { code: null, discount: 0 };
  await cart.save();

  // Notify (best-effort)
  await Notification.create({
    user: req.user._id,
    type: 'order',
    title: 'Order placed',
    message: `Your order ${order.orderNumber} has been placed successfully.`,
    link: `/orders/${order._id}`,
  });
  sendEmail({
    to: req.user.email,
    subject: `Order ${order.orderNumber} confirmed`,
    html: orderConfirmationTemplate(req.user.name, order),
  }).catch(() => null);

  return success(res, { statusCode: 201, message: 'Order placed successfully', data: order });
});

/** GET /orders  — current user's orders */
const myOrders = catchAsync(async (req, res) => {
  const total = await Order.countDocuments({ user: req.user._id });
  const features = new ApiFeatures(Order.find({ user: req.user._id }), req.query)
    .sort('-createdAt')
    .paginate();
  const orders = await features.query;
  return success(res, {
    message: 'Orders fetched',
    data: orders,
    meta: paginate({ page: features.page, limit: features.limitValue, total }),
  });
});

/** GET /orders/:id */
const getOrder = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw ApiError.notFound('Order not found');
  const isOwner = String(order.user._id) === String(req.user._id);
  if (!isOwner && req.user.role === 'customer') throw ApiError.forbidden('Not allowed');
  return success(res, { message: 'Order fetched', data: order });
});

/** POST /orders/:id/cancel  — user cancels their own pending order */
const cancelOrder = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (String(order.user) !== String(req.user._id) && req.user.role === 'customer') {
    throw ApiError.forbidden('Not allowed');
  }
  if (!['pending', 'confirmed'].includes(order.status)) {
    throw ApiError.badRequest('Order can no longer be cancelled');
  }
  await restoreStock(order.items);
  order.status = 'cancelled';
  order.cancelledAt = new Date();
  order.statusHistory.push({ status: 'cancelled', note: 'Cancelled by user', at: new Date() });
  await order.save();
  return success(res, { message: 'Order cancelled', data: order });
});

/* ------------------------- Admin / Manager ------------------------- */

/** GET /orders/admin/all */
const listAllOrders = catchAsync(async (req, res) => {
  const featuresForCount = new ApiFeatures(Order.find(), req.query).filter([
    'status',
    'paymentStatus',
    'paymentMethod',
  ]);
  const total = await Order.countDocuments(featuresForCount.filters);

  const features = new ApiFeatures(Order.find(), req.query)
    .filter(['status', 'paymentStatus', 'paymentMethod'])
    .sort('-createdAt')
    .paginate(20);
  const orders = await features.query.populate('user', 'name email');
  return success(res, {
    message: 'Orders fetched',
    data: orders,
    meta: paginate({ page: features.page, limit: features.limitValue, total }),
  });
});

/** PATCH /orders/:id/status */
const updateOrderStatus = catchAsync(async (req, res) => {
  const { status, note, carrier, trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  if (status === 'cancelled' && order.status !== 'cancelled') {
    await restoreStock(order.items);
    order.cancelledAt = new Date();
  }
  if (status === 'delivered') {
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'cod') order.paymentStatus = 'paid';
  }
  if (carrier || trackingNumber) {
    order.tracking = {
      carrier: carrier || order.tracking.carrier,
      trackingNumber: trackingNumber || order.tracking.trackingNumber,
    };
  }
  order.status = status;
  order.statusHistory.push({ status, note: note || '', at: new Date() });
  await order.save();

  await Notification.create({
    user: order.user,
    type: 'order',
    title: 'Order update',
    message: `Your order ${order.orderNumber} is now ${status}.`,
    link: `/orders/${order._id}`,
  });

  return success(res, { message: 'Order status updated', data: order });
});

module.exports = {
  createOrder,
  myOrders,
  getOrder,
  cancelOrder,
  listAllOrders,
  updateOrderStatus,
};
