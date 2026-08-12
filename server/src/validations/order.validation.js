'use strict';

const { z } = require('zod');
const { objectId } = require('./common');

const address = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().min(5),
  line1: z.string().trim().min(3),
  line2: z.string().trim().optional().default(''),
  city: z.string().trim().min(2),
  state: z.string().trim().optional().default(''),
  postalCode: z.string().trim().min(2),
  country: z.string().trim().min(2),
});

const createOrder = {
  body: z.object({
    shippingAddress: address,
    paymentMethod: z.enum(['cod', 'stripe', 'paypal']),
    couponCode: z.string().trim().optional().nullable(),
  }),
};

const updateOrderStatus = {
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned']),
    note: z.string().optional().default(''),
    carrier: z.string().optional(),
    trackingNumber: z.string().optional(),
  }),
};

module.exports = { createOrder, updateOrderStatus, address };
