'use strict';

const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String, trim: true, default: '' },
    type: { type: String, enum: ['percentage', 'fixed'], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: 0, min: 0 }, // cap for percentage coupons (0 = no cap)
    usageLimit: { type: Number, default: 0, min: 0 }, // 0 = unlimited
    usedCount: { type: Number, default: 0, min: 0 },
    perUserLimit: { type: Number, default: 1, min: 0 },
    usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    startsAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

/**
 * Validate coupon against an order context and return computed discount.
 * @returns {{valid:boolean, reason?:string, discount:number}}
 */
couponSchema.methods.evaluate = function evaluate(subtotal, userId) {
  const now = new Date();
  if (!this.isActive) return { valid: false, reason: 'Coupon is inactive', discount: 0 };
  if (now < this.startsAt) return { valid: false, reason: 'Coupon not yet active', discount: 0 };
  if (now > this.expiresAt) return { valid: false, reason: 'Coupon has expired', discount: 0 };
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, reason: 'Coupon usage limit reached', discount: 0 };
  }
  if (subtotal < this.minOrderAmount) {
    return { valid: false, reason: `Minimum order amount is ${this.minOrderAmount}`, discount: 0 };
  }
  if (userId && this.perUserLimit) {
    const usedByUser = this.usedBy.filter((id) => String(id) === String(userId)).length;
    if (usedByUser >= this.perUserLimit) {
      return { valid: false, reason: 'You have already used this coupon', discount: 0 };
    }
  }

  let discount = this.type === 'percentage' ? (subtotal * this.value) / 100 : this.value;
  if (this.type === 'percentage' && this.maxDiscount > 0) {
    discount = Math.min(discount, this.maxDiscount);
  }
  discount = Math.min(discount, subtotal);
  return { valid: true, discount: Math.round(discount * 100) / 100 };
};

module.exports = mongoose.model('Coupon', couponSchema);
