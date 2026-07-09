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
        const reg = await navigator.serviceWorker.ready;
        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
          const key = await pushService.getVapidKey();
          if (!key) {
            if (!silent) toast.error("Push isn't configured on the server yet");
            return false;
          }
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(key),
          });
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
