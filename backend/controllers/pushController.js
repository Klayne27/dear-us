import asyncHandler from '../utils/asyncHandler.js';
import { success, AppError } from '../utils/apiResponse.js';
import PushSubscription from '../models/PushSubscription.js';
import { vapidPublicKey, sendPushToUsers } from '../services/webpush.js';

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

// Sends a push to the requester's own devices so background delivery can be
// verified (close the app, then tap the button before locking the screen).
export const sendTest = asyncHandler(async (req, res) => {
  const result = await sendPushToUsers([req.user._id], {
    title: 'Our Universe 💗',
    body: "It works! You'll get love notes even when the app is closed.",
    url: '/',
    tag: 'test',
  });
  if (!result.configured) throw new AppError('Push is not configured on the server', 503);
  if (result.subs === 0) throw new AppError('No device is subscribed yet — enable notifications first', 400);
  success(res, 200, result, 'Test notification sent');
});
