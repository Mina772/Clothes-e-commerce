'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/ApiResponse');
const Order = require('../models/Order');
const env = require('../config/env');

/**
 * Create a Stripe PaymentIntent for an order.
 * Uses the Stripe SDK only when configured; otherwise returns a clear error.
 * NOTE: install `stripe` and set STRIPE_SECRET_KEY to enable live payments.
 */
const createStripeIntent = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (String(order.user) !== String(req.user._id)) throw ApiError.forbidden('Not allowed');
  if (order.paymentStatus === 'paid') throw ApiError.badRequest('Order already paid');
  if (!env.stripe.secretKey) {
    throw ApiError.badRequest('Stripe is not configured on the server');
  }

  // Lazy-require so the app runs without the optional dependency installed.
  // eslint-disable-next-line global-require, import/no-unresolved
  const Stripe = require('stripe');
  const stripe = Stripe(env.stripe.secretKey);
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(order.pricing.total * 100),
    currency: 'usd',
    metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
    automatic_payment_methods: { enabled: true },
  });

  return success(res, {
    message: 'Payment intent created',
    data: { clientSecret: intent.client_secret, publishableKeyRequired: true },
  });
});

/**
 * Confirm/settle a payment for an order (used by client after a successful
 * Stripe/PayPal confirmation). In production, prefer verifying via webhooks.
 */
const confirmPayment = catchAsync(async (req, res) => {
  const { provider, transactionId } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (String(order.user) !== String(req.user._id) && req.user.role === 'customer') {
    throw ApiError.forbidden('Not allowed');
  }
  order.paymentStatus = 'paid';
  order.status = order.status === 'pending' ? 'confirmed' : order.status;
  order.paymentResult = { id: transactionId || '', provider: provider || 'manual', paidAt: new Date() };
  order.statusHistory.push({ status: order.status, note: 'Payment received', at: new Date() });
  await order.save();
  return success(res, { message: 'Payment confirmed', data: order });
});

module.exports = { createStripeIntent, confirmPayment };
