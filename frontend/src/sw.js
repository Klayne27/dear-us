/* eslint-disable no-restricted-globals */
import { precacheAndRoute } from 'workbox-precaching';

// Precache the built app shell (injected by vite-plugin-pwa).
precacheAndRoute(self.__WB_MANIFEST);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// Where the API lives (compiled in by Vite, same source as the app's api.js).
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

// Push services rotate/expire endpoints (FCM does this routinely). Without
// this handler the device silently stops receiving pushes until the user next
// opens the app. Re-subscribe in the background and hand the server the new
// endpoint, authenticated by the old one it already knows.
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const oldSub = event.oldSubscription;
        const key = oldSub?.options?.applicationServerKey;
        if (!oldSub || !key) return;
        const newSub = await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: key,
        });
        await fetch(`${API_BASE}/push/resubscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ oldEndpoint: oldSub.endpoint, subscription: newSub.toJSON() }),
        });
      } catch {
        /* the next app open re-subscribes via usePush */
      }
    })()
  );
});

// Incoming Web Push → show a notification.
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const title = payload.title || 'Ourverse';
  const options = {
    body: payload.body || '',
    icon: payload.icon || '/pwa-192x192.png',
    badge: payload.badge || '/badge-72x72.png',
    tag: payload.tag || undefined,
    renotify: !!payload.tag,
    data: { url: payload.url || '/' },
    vibrate: [80, 40, 80],
  };

  event.waitUntil(
    (async () => {
      // If the app is already open and on-screen, the in-app (socket) notification
      // handles it — don't also raise a system push notification. When every tab is
      // hidden/closed (backgrounded, screen off, not running), show the push.
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const appVisible = clients.some((c) => c.visibilityState === 'visible' || c.focused);
      if (appVisible) return;
      await self.registration.showNotification(title, options);
    })()
  );
});

// Tap a notification → focus an open tab (and route it) or open a new one.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || '/';

  event.waitUntil(
    (async () => {
      const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientsList) {
        if ('focus' in client) {
          await client.focus();
          client.postMessage({ type: 'notification-navigate', url });
          return;
        }
      }
      // No open window: launch the app at the target path.
      if (self.clients.openWindow) await self.clients.openWindow(url);
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
