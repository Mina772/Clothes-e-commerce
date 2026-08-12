'use strict';

const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
    sku: { type: String, required: true },
    title: { type: String, required: true },
    image: { type: String, default: '' },
    size: { type: String, required: true },
    color: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
  },
  { _id: false },
);

const ORDER_STATUS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'];
const PAYMENT_STATUS = ['unpaid', 'paid', 'refunded', 'failed'];
const PAYMENT_METHOD = ['cod', 'stripe', 'paypal'];

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: { type: shippingAddressSchema, required: true },

    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
      shipping: { type: Number, default: 0, min: 0 },
      tax: { type: Number, default: 0, min: 0 },
      total: { type: Number, required: true, min: 0 },
    },
    couponCode: { type: String, default: null },

    paymentMethod: { type: String, enum: PAYMENT_METHOD, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUS, default: 'unpaid', index: true },
    paymentResult: {
      id: { type: String, default: '' },
      provider: { type: String, default: '' },
      paidAt: { type: Date },
    },

    status: { type: String, enum: ORDER_STATUS, default: 'pending', index: true },
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUS },
        note: { type: String, default: '' },
        at: { type: Date, default: Date.now },
      },
    ],

    tracking: {
      carrier: { type: String, default: '' },
      trackingNumber: { type: String, default: '' },
    },

    deliveredAt: { type: Date },
    cancelledAt: { type: Date },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, paymentStatus: 1 });

orderSchema.pre('save', function genNumber(next) {
  if (!this.orderNumber) {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    this.orderNumber = `ORD-${ts}-${rand}`;
  }
  if (this.isNew) {
    this.statusHistory = [{ status: this.status, note: 'Order created', at: new Date() }];
  }
  next();
});

orderSchema.statics.STATUS = ORDER_STATUS;
orderSchema.statics.PAYMENT_STATUS = PAYMENT_STATUS;
orderSchema.statics.PAYMENT_METHOD = PAYMENT_METHOD;

module.exports = mongoose.model('Order', orderSchema);
