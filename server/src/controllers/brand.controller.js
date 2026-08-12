'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/ApiResponse');
const Brand = require('../models/Brand');
const Product = require('../models/Product');

/** GET /brands */
const listBrands = catchAsync(async (req, res) => {
  const brands = await Brand.find({ isActive: true }).sort('name');
  return success(res, { message: 'Brands fetched', data: brands });
});

/** GET /brands/:idOrSlug */
const getBrand = catchAsync(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = /^[0-9a-fA-F]{24}$/.test(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const brand = await Brand.findOne(query);
  if (!brand) throw ApiError.notFound('Brand not found');
  return success(res, { message: 'Brand fetched', data: brand });
});

/** POST /brands */
const createBrand = catchAsync(async (req, res) => {
  const brand = await Brand.create(req.body);
  return success(res, { statusCode: 201, message: 'Brand created', data: brand });
});

/** PATCH /brands/:id */
const updateBrand = catchAsync(async (req, res) => {
  const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!brand) throw ApiError.notFound('Brand not found');
  return success(res, { message: 'Brand updated', data: brand });
});

/** DELETE /brands/:id */
const deleteBrand = catchAsync(async (req, res) => {
  const productCount = await Product.countDocuments({ brand: req.params.id });
  if (productCount > 0) throw ApiError.conflict('Cannot delete a brand that has products');
  const brand = await Brand.findByIdAndDelete(req.params.id);
  if (!brand) throw ApiError.notFound('Brand not found');
  return success(res, { message: 'Brand deleted' });
});

module.exports = { listBrands, getBrand, createBrand, updateBrand, deleteBrand };
