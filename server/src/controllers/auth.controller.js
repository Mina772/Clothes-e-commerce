'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/ApiResponse');
const User = require('../models/User');
const {
  signAccessToken,
  signRefreshToken,
  signVerifyToken,
  signResetToken,
  verifyRefreshToken,
  verifyVerifyToken,
  verifyResetToken,
} = require('../utils/token');
const { setAuthCookies, clearAuthCookies } = require('../utils/cookies');
const { sendEmail } = require('../utils/sendEmail');
const { verifyEmailTemplate, resetPasswordTemplate } = require('../utils/emailTemplates');

function issueTokens(user) {
  const payload = { sub: user._id.toString(), role: user.role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

/** POST /auth/register */
const register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('Email is already registered');

  const user = await User.create({ name, email, password });

  const verifyToken = signVerifyToken({ sub: user._id.toString() });
  await sendEmail({
    to: user.email,
    subject: 'Verify your email',
    html: verifyEmailTemplate(user.name, verifyToken),
  });

  const tokens = issueTokens(user);
  user.refreshTokens = [tokens.refreshToken];
  await user.save({ validateBeforeSave: false });
  setAuthCookies(res, tokens);

  return success(res, {
    statusCode: 201,
    message: 'Registration successful. Please verify your email.',
    data: { user, ...tokens },
  });
});

/** POST /auth/login */
const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password +refreshTokens');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('Account is disabled');

  const tokens = issueTokens(user);
  user.refreshTokens = [...(user.refreshTokens || []).slice(-4), tokens.refreshToken];
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  setAuthCookies(res, tokens);

  return success(res, { message: 'Login successful', data: { user, ...tokens } });
});

/** POST /auth/refresh */
const refresh = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) throw ApiError.unauthorized('Refresh token required');

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch (err) {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokens');
  if (!user || !(user.refreshTokens || []).includes(token)) {
    throw ApiError.unauthorized('Refresh token has been revoked');
  }

  const tokens = issueTokens(user);
  // rotate refresh token
  user.refreshTokens = user.refreshTokens.filter((t) => t !== token);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save({ validateBeforeSave: false });
  setAuthCookies(res, tokens);

  return success(res, { message: 'Token refreshed', data: tokens });
});

/** POST /auth/logout */
const logout = catchAsync(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await User.findById(decoded.sub).select('+refreshTokens');
      if (user) {
        user.refreshTokens = (user.refreshTokens || []).filter((t) => t !== token);
        await user.save({ validateBeforeSave: false });
      }
    } catch (err) {
      // token already invalid — nothing to revoke
    }
  }
  clearAuthCookies(res);
  return success(res, { message: 'Logged out successfully' });
});

/** GET /auth/me */
const me = catchAsync(async (req, res) => {
  return success(res, { message: 'Current user', data: { user: req.user } });
});

/** POST /auth/verify-email */
const verifyEmail = catchAsync(async (req, res) => {
  const { token } = req.body;
  let decoded;
  try {
    decoded = verifyVerifyToken(token);
  } catch (err) {
    throw ApiError.badRequest('Invalid or expired verification token');
  }
  const user = await User.findById(decoded.sub);
  if (!user) throw ApiError.notFound('User not found');
  user.isEmailVerified = true;
  await user.save({ validateBeforeSave: false });
  return success(res, { message: 'Email verified successfully', data: { user } });
});

/** POST /auth/forgot-password */
const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  // Always respond success to avoid user enumeration
  if (user) {
    const resetToken = signResetToken({ sub: user._id.toString() });
    await sendEmail({
      to: user.email,
      subject: 'Reset your password',
      html: resetPasswordTemplate(user.name, resetToken),
    });
  }
  return success(res, {
    message: 'If an account exists for that email, a reset link has been sent.',
  });
});

/** POST /auth/reset-password */
const resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;
  let decoded;
  try {
    decoded = verifyResetToken(token);
  } catch (err) {
    throw ApiError.badRequest('Invalid or expired reset token');
  }
  const user = await User.findById(decoded.sub).select('+refreshTokens');
  if (!user) throw ApiError.notFound('User not found');
  user.password = password;
  user.refreshTokens = []; // revoke all sessions
  await user.save();
  clearAuthCookies(res);
  return success(res, { message: 'Password reset successful. Please log in again.' });
});

/** POST /auth/change-password */
const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password +refreshTokens');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  user.password = newPassword;
  user.refreshTokens = [];
  await user.save();
  clearAuthCookies(res);
  return success(res, { message: 'Password changed. Please log in again.' });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
};
