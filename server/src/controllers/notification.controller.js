'use strict';

const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/ApiResponse');
const Notification = require('../models/Notification');

/** GET /notifications */
const listNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort('-createdAt')
    .limit(50);
  const unread = await Notification.countDocuments({ user: req.user._id, isRead: false });
  return success(res, { message: 'Notifications fetched', data: notifications, meta: { unread } });
});

/** PATCH /notifications/:id/read */
const markRead = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true },
  );
  if (!notification) throw ApiError.notFound('Notification not found');
  return success(res, { message: 'Marked as read', data: notification });
});

/** PATCH /notifications/read-all */
const markAllRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  return success(res, { message: 'All notifications marked as read' });
});

module.exports = { listNotifications, markRead, markAllRead };
