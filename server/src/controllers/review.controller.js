'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success, paginate } = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const Review = require('../models/Review');
const Order = require('../models/Order');

/** GET /products/:productId/reviews */
const listProductReviews = catchAsync(async (req, res) => {
  const filter = { product: req.params.productId };
  const total = await Review.countDocuments(filter);
  const features = new ApiFeatures(Review.find(filter), req.query).sort('-createdAt').paginate(10);
  const reviews = await features.query.populate('user', 'name avatar');
  return success(res, {
    message: 'Reviews fetched',
    data: reviews,
    meta: paginate({ page: features.page, limit: features.limitValue, total }),
  });
});

/** POST /reviews */
const createReview = catchAsync(async (req, res) => {
  const { product, rating, title, comment } = req.body;

  const existing = await Review.findOne({ product, user: req.user._id });
  if (existing) throw ApiError.conflict('You have already reviewed this product');

  const purchased = await Order.exists({
    user: req.user._id,
    'items.product': product,
    status: { $in: ['delivered', 'shipped', 'processing', 'confirmed'] },
  });

  const review = await Review.create({
    product,
    user: req.user._id,
    rating,
    title,
    comment,
    isVerifiedPurchase: Boolean(purchased),
  });
  return success(res, { statusCode: 201, message: 'Review submitted', data: review });
});

/** DELETE /reviews/:id */
const deleteReview = catchAsync(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (String(review.user) !== String(req.user._id) && req.user.role === 'customer') {
    throw ApiError.forbidden('Not allowed');
  }
  await Review.findOneAndDelete({ _id: review._id });
  return success(res, { message: 'Review deleted' });
});

module.exports = { listProductReviews, createReview, deleteReview };
