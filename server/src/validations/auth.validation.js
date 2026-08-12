'use strict';

const { z } = require('zod');

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

const email = z.string().trim().toLowerCase().email('Invalid email address');

const register = {
  body: z.object({
    name: z.string().trim().min(2, 'Name is too short').max(80),
    email,
    password,
  }),
};

const login = {
  body: z.object({
    email,
    password: z.string().min(1, 'Password is required'),
  }),
};

const forgotPassword = {
  body: z.object({ email }),
};

const resetPassword = {
  body: z.object({
    token: z.string().min(10, 'Invalid token'),
    password,
  }),
};

const changePassword = {
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: password,
  }),
};

const verifyEmail = {
  body: z.object({ token: z.string().min(10, 'Invalid token') }),
};

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  changePassword,
  verifyEmail,
};
