'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success, paginate } = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const Product = require('../models/Product');
const { uploadBuffer, destroy } = require('../config/cloudinary');

const POPULATE = [
  { path: 'category', select: 'name slug' },
  { path: 'subcategory', select: 'name slug' },
  { path: 'brand', select: 'name slug' },
];

/** GET /products */
const listProducts = catchAsync(async (req, res) => {
  const baseFilter = { isPublished: true };
  // allow admin/manager to view unpublished when explicitly requested
  if (req.query.includeUnpublished === 'true' && req.user && req.user.role !== 'customer') {
    delete baseFilter.isPublished;
  }

  const featuresForCount = new ApiFeatures(Product.find(baseFilter), req.query)
    .filter(['category', 'subcategory', 'brand', 'gender', 'isFeatured', 'basePrice', 'discountPercent'])
    .search(['title', 'description', 'tags']);
  const total = await Product.countDocuments(featuresForCount.filters);

  const features = new ApiFeatures(Product.find(baseFilter), req.query)
    .filter(['category', 'subcategory', 'brand', 'gender', 'isFeatured', 'basePrice', 'discountPercent'])
    .search(['title', 'description', 'tags'])
    .sort('-createdAt')
    .limitFields()
    .paginate();

  const products = await features.query.populate(POPULATE);

  return success(res, {
    message: 'Products fetched',
    data: products,
    meta: paginate({ page: features.page, limit: features.limitValue, total }),
  });
});

/** GET /products/featured */
const featuredProducts = catchAsync(async (req, res) => {
  const products = await Product.find({ isPublished: true, isFeatured: true })
    .sort('-createdAt')
    .limit(12)
    .populate(POPULATE);
  return success(res, { message: 'Featured products', data: products });
});

/** GET /products/:idOrSlug */
const getProduct = catchAsync(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = /^[0-9a-fA-F]{24}$/.test(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const product = await Product.findOne(query).populate(POPULATE);
  if (!product) throw ApiError.notFound('Product not found');
  return success(res, { message: 'Product fetched', data: product });
});

/** POST /products */
const createProduct = catchAsync(async (req, res) => {
  const product = await Product.create(req.body);
  return success(res, { statusCode: 201, message: 'Product created', data: product });
});

/** PATCH /products/:id */
const updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate(POPULATE);
  if (!product) throw ApiError.notFound('Product not found');
  return success(res, { message: 'Product updated', data: product });
});

/** DELETE /products/:id */
const deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');
  await Promise.all((product.images || []).map((img) => (img.publicId ? destroy(img.publicId) : null)));
  await product.deleteOne();
  return success(res, { message: 'Product deleted' });
});

/** POST /products/:id/images  (multipart, field: images) */
const uploadProductImages = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');
  if (!req.files || !req.files.length) throw ApiError.badRequest('No images uploaded');

  const uploaded = await Promise.all(
    req.files.map((file) => uploadBuffer(file.buffer, { folder: `fashion-store/products/${product._id}` })),
  );
  product.images.push(...uploaded.map((u) => ({ url: u.url, publicId: u.publicId, alt: product.title })));
  await product.save();
  return success(res, { message: 'Images uploaded', data: product.images });
});

module.exports = {
  listProducts,
  featuredProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
};
