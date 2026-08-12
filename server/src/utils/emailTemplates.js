'use strict';

const env = require('../config/env');

const wrap = (title, body) => `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111">
    <h1 style="font-size:20px;color:#111">${title}</h1>
    <div style="font-size:14px;line-height:1.6;color:#333">${body}</div>
    <hr style="border:none;border-top:1px solid #eee;margin:24px 0" />
    <p style="font-size:12px;color:#888">Fashion Store · This is an automated message, please do not reply.</p>
  </div>`;

function verifyEmailTemplate(name, token) {
  const url = `${env.clientUrl}/verify-email?token=${token}`;
  return wrap(
    'Verify your email',
    `<p>Hi ${name},</p>
     <p>Welcome to Fashion Store! Please confirm your email address to activate your account.</p>
     <p><a href="${url}" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">Verify Email</a></p>
     <p>Or paste this link into your browser:<br/>${url}</p>`,
  );
}

function resetPasswordTemplate(name, token) {
  const url = `${env.clientUrl}/reset-password?token=${token}`;
  return wrap(
    'Reset your password',
    `<p>Hi ${name},</p>
     <p>We received a request to reset your password. This link expires in 15 minutes.</p>
     <p><a href="${url}" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">Reset Password</a></p>
     <p>If you did not request this, you can safely ignore this email.</p>`,
  );
}

function orderConfirmationTemplate(name, order) {
  return wrap(
    'Order confirmed',
    `<p>Hi ${name},</p>
     <p>Thank you for your order <strong>${order.orderNumber}</strong>.</p>
     <p>Total: <strong>$${order.pricing.total.toFixed(2)}</strong></p>
     <p>We will notify you when your items ship.</p>`,
  );
}

module.exports = { verifyEmailTemplate, resetPasswordTemplate, orderConfirmationTemplate };
