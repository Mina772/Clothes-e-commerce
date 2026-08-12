'use strict';

const mongoose = require('mongoose');
const Product = require('./Product');

const reviewSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, trim: true, maxlength: 120, default: '' },
    comment: { type: String, trim: true, maxlength: 2000, default: '' },
    isVerifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// One review per user per product
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

/**
 * Recalculate a product's rating aggregate after review changes.
 */
reviewSchema.statics.recalcProductRating = async function recalc(productId) {
  const stats = await this.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$product',
        ratingsCount: { $sum: 1 },
        ratingsAverage: { $avg: '$rating' },
      },
    },
  ]);
  const update = stats.length
    ? { ratingsCount: stats[0].ratingsCount, ratingsAverage: stats[0].ratingsAverage }
    : { ratingsCount: 0, ratingsAverage: 0 };
  await Product.findByIdAndUpdate(productId, update);
};

reviewSchema.post('save', function afterSave(doc) {
  doc.constructor.recalcProductRating(doc.product);
});

reviewSchema.post('findOneAndDelete', function afterDelete(doc) {
  if (doc) doc.constructor.recalcProductRating(doc.product);
});

module.exports = mongoose.model('Review', reviewSchema);
