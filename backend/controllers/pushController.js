import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import PushSubscription from '../models/PushSubscription.js';
import { vapidPublicKey } from '../services/webpush.js';

export const getVapidKey = asyncHandler(async (req, res) => {
  success(res, 200, { key: vapidPublicKey() }, 'VAPID public key');
});

export const subscribe = asyncHandler(async (req, res) => {
  const { endpoint, keys } = req.body || {};
  if (!endpoint || !keys?.p256dh || !keys?.auth) throw new AppError('Invalid subscription', 400);
  // One row per endpoint; re-subscribing updates the owning user.
  await PushSubscription.findOneAndUpdate(
    { endpoint },
    { user: req.user._id, endpoint, keys },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  success(res, 201, null, 'Push subscription saved');
});

export const unsubscribe = asyncHandler(async (req, res) => {
  const { endpoint } = req.body || {};
  if (endpoint) await PushSubscription.deleteOne({ endpoint });
  success(res, 200, null, 'Push subscription removed');
});
