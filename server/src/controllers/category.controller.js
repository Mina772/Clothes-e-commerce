'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/ApiResponse');
const Category = require('../models/Category');
const Product = require('../models/Product');

/** GET /categories (tree of top-level with subcategories) */
const listCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ parent: null, isActive: true })
    .sort('sortOrder name')
    .populate({ path: 'subcategories', match: { isActive: true }, options: { sort: { sortOrder: 1 } } });
  return success(res, { message: 'Categories fetched', data: categories });
});

/** GET /categories/:idOrSlug */
const getCategory = catchAsync(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = /^[0-9a-fA-F]{24}$/.test(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const category = await Category.findOne(query).populate('subcategories');
  if (!category) throw ApiError.notFound('Category not found');
  return success(res, { message: 'Category fetched', data: category });
});

/** POST /categories */
const createCategory = catchAsync(async (req, res) => {
  const category = await Category.create(req.body);
  return success(res, { statusCode: 201, message: 'Category created', data: category });
});

/** PATCH /categories/:id */
const updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw ApiError.notFound('Category not found');
  return success(res, { message: 'Category updated', data: category });
});

/** DELETE /categories/:id */
const deleteCategory = catchAsync(async (req, res) => {
  const productCount = await Product.countDocuments({ category: req.params.id });
  if (productCount > 0) throw ApiError.conflict('Cannot delete a category that has products');
  const hasChildren = await Category.countDocuments({ parent: req.params.id });
  if (hasChildren > 0) throw ApiError.conflict('Cannot delete a category that has subcategories');
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');
  return success(res, { message: 'Category deleted' });
});

module.exports = {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
