import webpush from 'web-push';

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

export const sendPush = (subscription, payload) =>
  webpush.sendNotification(subscription, JSON.stringify(payload));
