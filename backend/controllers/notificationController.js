import asyncHandler from '../utils/asyncHandler.js';
import { success } from '../utils/apiResponse.js';
import Notification from '../models/Notification.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const items = await Notification.find({ recipient: req.user._id })
    .sort('-createdAt')
    .limit(50)
    .populate('actor', 'name avatar');
  success(res, 200, { items }, 'Notifications fetched');
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  success(res, 200, null, 'Notifications marked read');
});
