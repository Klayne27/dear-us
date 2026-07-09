import webpush from 'web-push';
import PushSubscription from '../models/PushSubscription.js';

let enabled = false;

// Configure VAPID from env. Push is simply disabled (not fatal) if keys are
// missing, so the app still runs without them.
export const initWebPush = () => {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(
      VAPID_SUBJECT || 'mailto:hello@our-universe.app',
      VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY
    );
    enabled = true;
    console.log('🔔 Web Push enabled');
  } else {
    console.log('🔕 Web Push disabled — set VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY to enable');
  }
};

export const isPushEnabled = () => enabled;
export const vapidPublicKey = () => process.env.VAPID_PUBLIC_KEY || null;

// Send a push to every subscription owned by the given users. This is what
// delivers a notification when the recipient's app is CLOSED. Dead endpoints
// (404/410) are pruned; a 403 usually means the VAPID keys don't match the ones
// used at subscribe time. Result is logged so delivery is observable in logs.
export const sendPushToUsers = async (userIds, payload) => {
  if (!enabled) {
    console.log('🔕 push skipped — VAPID keys not configured on the server');
    return { configured: false, subs: 0, sent: 0, failed: 0 };
  }

  const subs = await PushSubscription.find({ user: { $in: userIds } });
  let sent = 0;
  let failed = 0;

  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } },
          JSON.stringify(payload),
          { TTL: 60 * 60 * 24, urgency: 'high' } // wake sleeping devices; keep 24h
        );
        sent += 1;
      } catch (err) {
        failed += 1;
        if (err.statusCode === 404 || err.statusCode === 410) {
          await PushSubscription.deleteOne({ _id: s._id }); // expired — prune
        } else {
          console.error('push send error:', err.statusCode, err.body || err.message);
        }
      }
    })
  );

  console.log(`🔔 push → users=${userIds.length} subs=${subs.length} sent=${sent} failed=${failed}`);
  return { configured: true, subs: subs.length, sent, failed };
};
