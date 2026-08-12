'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/ApiResponse');
const Coupon = require('../models/Coupon');

/** GET /coupons  (admin) */
const listCoupons = catchAsync(async (req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  return success(res, { message: 'Coupons fetched', data: coupons });
});

/** POST /coupons  (admin) */
const createCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  return success(res, { statusCode: 201, message: 'Coupon created', data: coupon });
});

/** PATCH /coupons/:id  (admin) */
const updateCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw ApiError.notFound('Coupon not found');
  return success(res, { message: 'Coupon updated', data: coupon });
});

/** DELETE /coupons/:id  (admin) */
const deleteCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw ApiError.notFound('Coupon not found');
  return success(res, { message: 'Coupon deleted' });
});

/** POST /coupons/validate  (customer) */
const validateCoupon = catchAsync(async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: String(code).toUpperCase() });
  if (!coupon) throw ApiError.notFound('Invalid coupon code');
  const result = coupon.evaluate(Number(subtotal) || 0, req.user._id);
  if (!result.valid) throw ApiError.badRequest(result.reason);
  return success(res, { message: 'Coupon is valid', data: { code: coupon.code, discount: result.discount } });
});

module.exports = { listCoupons, createCoupon, updateCoupon, deleteCoupon, validateCoupon };
