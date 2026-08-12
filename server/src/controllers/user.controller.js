'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success, paginate } = require('../utils/ApiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const User = require('../models/User');
const { uploadBuffer, destroy } = require('../config/cloudinary');
const { ROLES } = require('../config/rbac');

/* ----------------------------- Profile ----------------------------- */

/** PATCH /users/me */
const updateProfile = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, req.body, {
    new: true,
    runValidators: true,
  });
  return success(res, { message: 'Profile updated', data: { user } });
});

/** POST /users/me/avatar  (multipart, field: avatar) */
const updateAvatar = catchAsync(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No image uploaded');
  const user = await User.findById(req.user._id);
  if (user.avatar && user.avatar.publicId) await destroy(user.avatar.publicId);
  const uploaded = await uploadBuffer(req.file.buffer, { folder: 'fashion-store/avatars' });
  user.avatar = { url: uploaded.url, publicId: uploaded.publicId };
  await user.save({ validateBeforeSave: false });
  return success(res, { message: 'Avatar updated', data: { user } });
});

/* ---------------------------- Addresses ---------------------------- */

/** GET /users/me/addresses */
const listAddresses = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  return success(res, { message: 'Addresses fetched', data: user.addresses });
});

/** POST /users/me/addresses */
const addAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) user.addresses.forEach((a) => { a.isDefault = false; });
  user.addresses.push(req.body);
  await user.save();
  return success(res, { statusCode: 201, message: 'Address added', data: user.addresses });
});

/** PATCH /users/me/addresses/:addressId */
const updateAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw ApiError.notFound('Address not found');
  if (req.body.isDefault) user.addresses.forEach((a) => { a.isDefault = false; });
  Object.assign(address, req.body);
  await user.save();
  return success(res, { message: 'Address updated', data: user.addresses });
});

/** DELETE /users/me/addresses/:addressId */
const deleteAddress = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw ApiError.notFound('Address not found');
  address.deleteOne();
  await user.save();
  return success(res, { message: 'Address removed', data: user.addresses });
});

/* ------------------------- Admin management ------------------------ */

/** GET /users  (admin) */
const listUsers = catchAsync(async (req, res) => {
  const featuresForCount = new ApiFeatures(User.find(), req.query)
    .filter(['role', 'isActive', 'isEmailVerified'])
    .search(['name', 'email']);
  const total = await User.countDocuments(featuresForCount.filters);

  const features = new ApiFeatures(User.find(), req.query)
    .filter(['role', 'isActive', 'isEmailVerified'])
    .search(['name', 'email'])
    .sort('-createdAt')
    .paginate(20);
  const users = await features.query;
  return success(res, {
    message: 'Users fetched',
    data: users,
    meta: paginate({ page: features.page, limit: features.limitValue, total }),
  });
});

/** PATCH /users/:id/role  (admin) */
const updateUserRole = catchAsync(async (req, res) => {
  const { role } = req.body;
  if (!Object.values(ROLES).includes(role)) throw ApiError.badRequest('Invalid role');
  if (String(req.params.id) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot change your own role');
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw ApiError.notFound('User not found');
  return success(res, { message: 'User role updated', data: { user } });
});

/** PATCH /users/:id/status  (admin) */
const toggleUserStatus = catchAsync(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    throw ApiError.badRequest('You cannot disable your own account');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  return success(res, { message: `User ${user.isActive ? 'enabled' : 'disabled'}`, data: { user } });
});

module.exports = {
  updateProfile,
  updateAvatar,
  listAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  listUsers,
  updateUserRole,
  toggleUserStatus,
};
