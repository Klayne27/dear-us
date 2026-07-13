import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as pushService from '../services/pushService.js';

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
};

export const isPushSupported = () =>
  typeof navigator !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

// A subscription created under a different VAPID key is permanently dead: the
// server's sends fail with 403 forever, and 403s are not pruned. Detect the
// mismatch so subscribe() can replace it with a fresh subscription.
const matchesServerKey = (sub, serverKey) => {
  try {
    const current = new Uint8Array(sub.options.applicationServerKey);
    const expected = urlBase64ToUint8Array(serverKey);
    return current.length === expected.length && current.every((b, i) => b === expected[i]);
  } catch {
    return true; // options not readable on this browser — assume it's fine
  }
};

export const usePush = () => {
  const supported = isPushSupported();
  const [permission, setPermission] = useState(supported ? Notification.permission : 'unsupported');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supported) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setIsSubscribed(!!sub))
      .catch(() => {});
  }, [supported]);

  // silent = don't toast (used for background re-subscribe on load)
  const subscribe = useCallback(
    async ({ silent = false } = {}) => {
      if (!supported) {
        if (!silent) toast.error("Notifications aren't supported on this device");
        return false;
      }
      try {
        setBusy(true);
        let perm = Notification.permission;
        if (perm === 'default') perm = await Notification.requestPermission();
        setPermission(perm);
        if (perm !== 'granted') {
          if (!silent) toast('Allow notifications in your browser settings to get alerts');
          return false;
        }
        const key = await pushService.getVapidKey();
        if (!key) {
          if (!silent) toast.error("Push isn't configured on the server yet");
          return false;
        }

        const reg = await navigator.serviceWorker.ready;
        let sub = await reg.pushManager.getSubscription();

        // Heal subscriptions made under an old/mismatched VAPID key — they
        // look alive but every push to them bounces with 403.
        if (sub && !matchesServerKey(sub, key)) {
          await sub.unsubscribe().catch(() => {});
          sub = null;
        }

        if (!sub) {
          try {
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(key),
            });
          } catch {
            // InvalidStateError: an existing subscription with a different key
            // is still registered — drop it and retry once.
            const existing = await reg.pushManager.getSubscription();
            if (existing) await existing.unsubscribe().catch(() => {});
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(key),
            });
          }
        }
        await pushService.saveSubscription(sub.toJSON());
        setIsSubscribed(true);
        if (!silent) toast.success('Notifications are on 🔔');
        return true;
      } catch {
        if (!silent) toast.error('Could not enable notifications');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [supported]
  );

  const sendTest = useCallback(async () => {
    try {
      await pushService.sendTestPush();
      toast.success('Test sent — lock your screen to see it land 🔔');
    } catch (e) {
      const msg = e?.response?.data?.message || 'Could not send a test notification';
      toast.error(msg);
    }
  }, []);

  const unsubscribe = useCallback(async () => {
    if (!supported) return;
    try {
      setBusy(true);
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await pushService.removeSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setIsSubscribed(false);
      toast('Notifications turned off');
    } catch {
      /* ignore */
    } finally {
      setBusy(false);
    }
  }, [supported]);

  return { supported, permission, isSubscribed, busy, subscribe, unsubscribe, sendTest };
};
