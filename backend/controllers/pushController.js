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

// Called by the SERVICE WORKER (no JWT available there) when the push service
// rotates a device's endpoint — see sw.js `pushsubscriptionchange`. Without
// this, a rotated endpoint means silence until the user next opens the app.
// The old endpoint acts as the credential: we only accept a swap for an
// endpoint we already know, and the new row inherits its owner.
export const resubscribe = asyncHandler(async (req, res) => {
  const { oldEndpoint, subscription } = req.body || {};
  const { endpoint, keys } = subscription || {};
  if (!oldEndpoint || !endpoint || !keys?.p256dh || !keys?.auth) {
    throw new AppError('Invalid resubscription', 400);
  }
  const old = await PushSubscription.findOne({ endpoint: oldEndpoint });
  if (!old) throw new AppError('Unknown subscription', 404);

  await PushSubscription.findOneAndUpdate(
    { endpoint },
    { user: old.user, endpoint, keys },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  if (oldEndpoint !== endpoint) await PushSubscription.deleteOne({ endpoint: oldEndpoint });
  success(res, 200, null, 'Subscription refreshed');
});

// Sends a push to the requester's own devices so background delivery can be
// verified (close the app, then tap the button before locking the screen).
export const sendTest = asyncHandler(async (req, res) => {
  const result = await sendPushToUsers([req.user._id], {
    title: 'Ourverse',
    body: "It works! You'll get love notes even when the app is closed.",
    url: '/',
    tag: 'test',
  });
  if (!result.configured) throw new AppError('Push is not configured on the server', 503);
  if (result.subs === 0) throw new AppError('No device is subscribed yet — enable notifications first', 400);
  success(res, 200, result, 'Test notification sent');
});
