import { success } from '../utils/apiResponse.js';
import Notification from '../models/Notification.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 30 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const filter = { recipient: req.user._id };

  const [items, total] = await Promise.all([
    Notification.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit))
      .populate('actor', 'name avatar'),
    Notification.countDocuments(filter),
  ]);

  success(res, 200, {
    items,
    total,
    page: Number(page),
    hasMore: skip + items.length < total,
  }, 'Notifications fetched');
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  success(res, 200, null, 'Notifications marked read');
});
