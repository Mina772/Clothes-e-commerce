'use strict';

const { z } = require('zod');
const { objectId } = require('./common');

const addItem = {
  body: z.object({
    productId: objectId,
    variantId: objectId,
    quantity: z.coerce.number().int().min(1).max(20).default(1),
  }),
};

const updateItem = {
  params: z.object({ itemId: objectId }),
  body: z.object({
    quantity: z.coerce.number().int().min(1).max(20),
  }),
};

const applyCoupon = {
  body: z.object({ code: z.string().trim().min(2).toUpperCase() }),
};

module.exports = { addItem, updateItem, applyCoupon };
