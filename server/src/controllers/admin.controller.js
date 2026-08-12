'use strict';

const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/ApiResponse');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { ROLES } = require('../config/rbac');

/** GET /admin/dashboard — high-level KPIs */
const dashboard = catchAsync(async (req, res) => {
  const paidMatch = { paymentStatus: 'paid' };

  const [revenueAgg, orderCount, customerCount, productCount, lowStock, statusBreakdown] =
    await Promise.all([
      Order.aggregate([
        { $match: paidMatch },
        { $group: { _id: null, total: { $sum: '$pricing.total' }, count: { $sum: 1 } } },
      ]),
      Order.countDocuments(),
      User.countDocuments({ role: ROLES.CUSTOMER }),
      Product.countDocuments(),
      Product.aggregate([
        { $unwind: '$variants' },
        { $match: { 'variants.stock': { $lte: 5 } } },
        { $count: 'count' },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

  const revenue = revenueAgg[0] ? revenueAgg[0].total : 0;
  const paidOrders = revenueAgg[0] ? revenueAgg[0].count : 0;

  return success(res, {
    message: 'Dashboard metrics',
    data: {
      revenue: Math.round(revenue * 100) / 100,
      paidOrders,
      totalOrders: orderCount,
      customers: customerCount,
      products: productCount,
      lowStockVariants: lowStock[0] ? lowStock[0].count : 0,
      averageOrderValue: paidOrders ? Math.round((revenue / paidOrders) * 100) / 100 : 0,
      ordersByStatus: statusBreakdown.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
    },
  });
});

/** GET /admin/analytics/sales?days=30 — revenue time series */
const salesAnalytics = catchAsync(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365);
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const series = await Order.aggregate([
    { $match: { paymentStatus: 'paid', createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$pricing.total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', revenue: 1, orders: 1 } },
  ]);

  return success(res, { message: 'Sales analytics', data: series });
});

/** GET /admin/analytics/top-products */
const topProducts = catchAsync(async (req, res) => {
  const products = await Product.find()
    .sort('-soldCount')
    .limit(10)
    .select('title slug soldCount basePrice ratingsAverage images');
  return success(res, { message: 'Top products', data: products });
});

module.exports = { dashboard, salesAnalytics, topProducts };
