'use strict';

const { z } = require('zod');
const { objectId } = require('./common');

const createCategory = {
  body: z.object({
    name: z.string().trim().min(2).max(60),
    description: z.string().trim().optional().default(''),
    parent: objectId.optional().nullable(),
    sortOrder: z.coerce.number().int().optional().default(0),
    isActive: z.boolean().optional().default(true),
  }),
};

const createBrand = {
  body: z.object({
    name: z.string().trim().min(2).max(60),
    description: z.string().trim().optional().default(''),
    website: z.string().url().optional().or(z.literal('')).default(''),
    isActive: z.boolean().optional().default(true),
  }),
};

const createReview = {
  body: z.object({
    product: objectId,
    rating: z.coerce.number().int().min(1).max(5),
    title: z.string().trim().max(120).optional().default(''),
    comment: z.string().trim().max(2000).optional().default(''),
  }),
};

const createCoupon = {
  body: z.object({
    code: z.string().trim().min(2).max(24).toUpperCase(),
    description: z.string().optional().default(''),
    type: z.enum(['percentage', 'fixed']),
    value: z.coerce.number().min(0),
    minOrderAmount: z.coerce.number().min(0).optional().default(0),
    maxDiscount: z.coerce.number().min(0).optional().default(0),
    usageLimit: z.coerce.number().int().min(0).optional().default(0),
    perUserLimit: z.coerce.number().int().min(0).optional().default(1),
    startsAt: z.coerce.date().optional(),
    expiresAt: z.coerce.date(),
    isActive: z.boolean().optional().default(true),
  }),
};

const updateProfile = {
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z.string().trim().max(30).optional(),
  }),
};

const addressBody = {
  body: z.object({
    label: z.string().trim().optional().default('Home'),
    fullName: z.string().trim().min(2),
    phone: z.string().trim().min(5),
    line1: z.string().trim().min(3),
    line2: z.string().trim().optional().default(''),
    city: z.string().trim().min(2),
    state: z.string().trim().optional().default(''),
    postalCode: z.string().trim().min(2),
    country: z.string().trim().min(2).default('US'),
    isDefault: z.boolean().optional().default(false),
  }),
};

module.exports = {
  createCategory,
  createBrand,
  createReview,
  createCoupon,
  updateProfile,
  addressBody,
};
