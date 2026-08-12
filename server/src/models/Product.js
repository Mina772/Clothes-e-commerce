'use strict';

const mongoose = require('mongoose');
const slugify = require('slugify');

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    barcode: { type: String, trim: true, default: '' },
    size: { type: String, required: true, trim: true }, // e.g. XS,S,M,L,XL or 40,41
    color: { type: String, required: true, trim: true }, // display name
    colorHex: { type: String, trim: true, default: '#000000' },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0, default: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { _id: true },
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160, index: 'text' },
    slug: { type: String, unique: true, index: true },
    description: { type: String, required: true, trim: true },
    summary: { type: String, trim: true, default: '', maxlength: 280 },

    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', default: null, index: true },
    collections: [{ type: String, trim: true, index: true }],

    gender: { type: String, enum: ['men', 'women', 'unisex', 'kids'], default: 'unisex', index: true },
    material: { type: String, trim: true, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],

    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        alt: { type: String, default: '' },
      },
    ],

    basePrice: { type: Number, required: true, min: 0, index: true },
    currency: { type: String, default: 'USD' },
    discountPercent: { type: Number, min: 0, max: 90, default: 0 },

    variants: {
      type: [variantSchema],
      validate: [(v) => Array.isArray(v) && v.length > 0, 'At least one variant is required'],
    },

    ratingsAverage: { type: Number, default: 0, min: 0, max: 5, set: (v) => Math.round(v * 10) / 10 },
    ratingsCount: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0, index: true },

    isPublished: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

// Compound & text indexes for search and filtering performance
productSchema.index({ title: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, gender: 1, basePrice: 1 });
productSchema.index({ isPublished: 1, isFeatured: 1, createdAt: -1 });

productSchema.virtual('finalPrice').get(function finalPrice() {
  if (!this.discountPercent) return this.basePrice;
  return Math.round(this.basePrice * (1 - this.discountPercent / 100) * 100) / 100;
});

productSchema.virtual('totalStock').get(function totalStock() {
  return (this.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0);
});

productSchema.virtual('inStock').get(function inStock() {
  return (this.variants || []).some((v) => v.stock > 0 && v.isActive);
});

productSchema.pre('validate', function setSlug(next) {
  if (this.isModified('title') || !this.slug) {
    const rand = Math.random().toString(36).slice(2, 7);
    this.slug = `${slugify(this.title, { lower: true, strict: true })}-${rand}`;
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
