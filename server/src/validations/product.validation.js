'use strict';

const { z } = require('zod');
const { objectId } = require('./common');

const variant = z.object({
  sku: z.string().trim().min(1),
  barcode: z.string().trim().optional().default(''),
  size: z.string().trim().min(1),
  color: z.string().trim().min(1),
  colorHex: z.string().trim().optional().default('#000000'),
  price: z.coerce.number().min(0),
  compareAtPrice: z.coerce.number().min(0).optional().default(0),
  stock: z.coerce.number().int().min(0).default(0),
  image: z.string().optional().default(''),
  isActive: z.boolean().optional().default(true),
});

const createProduct = {
  body: z.object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().min(10),
    summary: z.string().trim().max(280).optional().default(''),
    category: objectId,
    subcategory: objectId.optional().nullable(),
    brand: objectId.optional().nullable(),
    collections: z.array(z.string()).optional().default([]),
    gender: z.enum(['men', 'women', 'unisex', 'kids']).optional().default('unisex'),
    material: z.string().optional().default(''),
    tags: z.array(z.string()).optional().default([]),
    images: z
      .array(z.object({ url: z.string().url(), publicId: z.string().optional().default(''), alt: z.string().optional().default('') }))
      .optional()
      .default([]),
    basePrice: z.coerce.number().min(0),
    discountPercent: z.coerce.number().min(0).max(90).optional().default(0),
    variants: z.array(variant).min(1, 'At least one variant is required'),
    isPublished: z.boolean().optional().default(true),
    isFeatured: z.boolean().optional().default(false),
  }),
};

const updateProduct = {
  params: z.object({ id: objectId }),
  body: createProduct.body.partial(),
};

module.exports = { createProduct, updateProduct };
