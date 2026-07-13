# Ourverse — Handoff

_Last updated: July 13, 2026_

A snapshot of the project and everything implemented in the recent working cycle, so the next developer (or AI session) can pick this up with full context. Setup, env vars, seeding, and deployment live in [README.md](README.md) — note its **Features** section is partly outdated (it still lists the Polaroid Wall, Dreams, and the accent-color setting; those became the Photo Booth, the Bucketlist, and a fixed accent respectively).

---

## 1. Project overview

**Ourverse** is a private couples PWA for exactly two people — no public registration, two seeded accounts (`npm run seed` in `backend/`). Partners collect memories, letters, voice notes, a shared playlist, calendar plans, photo-booth strips, milestones, and a bucketlist of ideas.

- **Stack**: MERN (MongoDB Atlas, Express, React 18 + Vite, Node) · Cloudinary (media) · TanStack Query (server state, incl. infinite queries) · Zustand (auth/theme, persisted) · Tailwind CSS · Framer Motion · socket.io (live sync between the two partners) · web-push (background notifications) · vite-plugin-pwa (`injectManifest`, custom `frontend/src/sw.js`).
- **Layout**: mobile-first, phone-width centered column (`AppLayout`), sticky navbar, bottom nav with a notched cutout bar + FAB quick actions.
- **Data is real**: the dev backend connects to the couple's production Atlas DB and Cloudinary account. Treat all interactions as production — don't create/delete test data casually, and remember writes can push a notification to the partner's phone.
- **Deployment**: backend on Render (`backend/`), frontend on Netlify (`frontend/`); see README's deployment section.

Repo layout: `backend/` (models → controllers → routes, registered in `server.js`; shared helpers in `utils/` and `services/`) and `frontend/src/` (`pages/`, `components/`, `hooks/` (one React-Query hook file per resource), `services/` (API calls), `stores/`, `styles/`, `animations/`).

---

## 2. Design system — neobrutalist pastel

The app was fully re-skinned from a soft "dreamy gradient" look to **neobrutalist pastel**: flat lilac page, warm-white cards with thick ink outlines, hard offset shadows (zero blur), vivid rose + butter-yellow accents, inverted black-pill badges/tabs, Space Grotesk display font. Dark mode is a deep violet night with light outlines.

Everything funnels through two files — **change tokens there, not per-page styles**:

| File | Owns |
|---|---|
| `frontend/tailwind.config.js` | Named pastels, semantic color bindings, radius scale, **hard shadows** (`shadow-soft/lift/press/fab` — all `Npx Npx 0` offsets colored by `--shadow-ink`), flat "gradients" (`bg-gradient-accent` is deliberately a solid fill), `grid-paper` background, fonts, keyframes |
| `frontend/src/styles/index.css` | CSS-var theme tokens for light/dark (`--surface`, `--surface-2`, `--content`, `--line`, `--shadow-ink`, `--accent`, `--accent-2`, `--danger`, `--success`) and the component classes: `btn-primary/secondary/danger` (press-in physics), `icon-btn(-danger)`, `card-cosmic`/`card-soft`, `seg`/`seg-btn`/`seg-thumb` (segmented controls with a framer-motion `layoutId` thumb), `badge`/`badge-solid`, `input-field`, `section-label`, `skeleton` (shimmer) |

**Rules to preserve**: no blur/glow shadows, no real gradients, 2px `border-line` outlines on cards/inputs/pills, black text on accent fills (`text-ink`), and the accent is **fixed** — the accent-color picker was removed from Settings and its runtime plumbing stripped (`frontend/src/stores/themeStore.js` now only handles light/dark).

PWA icons in `frontend/public/` were regenerated in-theme: rose heart sticker with ink outline (`pwa-*`, `favicon.*`, `apple-touch-icon.png`), full-bleed safe-zone `maskable-*`, and white-silhouette `badge-72/96` for Android status bars. Motion presets live in `frontend/src/animations/variants.js` (spring-first, `popIn` drives modals).

---

## 3. Features added this cycle

- **"Us" page** — `frontend/src/pages/Us.jsx`: Memories + Playlist under segmented tabs; replaced the Memories nav button (nav config: `frontend/src/constants/navigation.js`). `/memories` and `/songs` redirect to `/us` (`routes/AppRoutes.jsx`); `Memories.jsx` and `Songs.jsx` accept an `embedded` prop that drops their page padding.
- **Memory slideshow** — `frontend/src/components/memories/MemorySlideshow.jsx`, launched from a play button in `Memories.jsx`. Prompts "Add a soundtrack?" when the playlist has playable YouTube songs; plays a random song (new random pick on song end) behind a crossfading, Ken-Burns slideshow. Photos use `imgFull`, videos their poster frame.
- **Bucketlist** — `frontend/src/pages/Bucketlist.jsx` (+ `hooks/useIdeas.js`, `services/ideaService.js`; backend `models/Idea.js`, `controllers/ideaController.js`, `routes/ideaRoutes.js` at `/api/ideas`). Ideas tab + Bucketlist tab: an idea "seals" into the bucketlist when **both** partners heart it (derived from `likes.length >= 2`, no flag). Pitching auto-hearts your own idea. Hearts are optimistic. Notification types `idea` and `bucketlist` were added end-to-end (Notification enum, backend `notificationService.js`, frontend `NotificationsSheet.jsx` + `SocketContext.jsx`). Replaced the playlist quick-action in `BottomNav.jsx`.
- **Home additions** — `components/home/IdeaSparks.jsx`: up to 3 unsealed ideas below `UpcomingPlans`, heartable in place (shares the `['ideas']` cache, so Home and Bucketlist stay in sync); hidden when empty.
- **Editable memories** — pencil action on memory cards opens the existing sheet prefilled (`useUpdateMemory` already existed; UI added in `Memories.jsx`).
- **Playlist shuffle** — toggle in the `Songs.jsx` player. Plays every song exactly once (played-set in a ref), then **pauses**; toggling restarts a round; manual picks count as played.
- **Timeline images** — milestone form capped at 2 photos with thumbnail previews + remove buttons (`pages/Timeline.jsx`).
- **Event details modal** — calendar event cards (list + calendar views) open a modal with icon, full date/time/location/note and author (`pages/Calendar.jsx`).
- **Letters filters** — All / Received / Sent segmented tabs combined with search (`pages/Letters.jsx`).
- **Notifications, infinite** — 30/page: backend paging in `controllers/notificationController.js`; `useNotifications`/`useNotificationItems` in `hooks/useNotifications.js` (infinite query + flattener); `react-intersection-observer` sentinel in `NotificationsSheet.jsx`; socket prepend updated for the paged cache shape in `context/SocketContext.jsx`.
- **Photobooth zoom + fullscreen** — `components/booth/CameraBooth.jsx`: 1x/2x/3x digital zoom (preview `scale()` + matching center-crop in `captureFrame(video, maxW, zoom)`, so captures match the framing) and a fullscreen mode with in-view Start/Cancel controls. Shared BoothRoom still shoots at 1x.
- **Event push reminders** — `backend/services/eventReminders.js`, started from `server.js`: hourly check, pushes "coming up tomorrow" to **both** partners; `reminderSent` on the Event model guarantees one reminder per event.

---

## 4. Fixes shipped

- **Input icons vanished on focus** — `.input-field` had a focus transform; transforms create a stacking context that painted the opaque input above its absolutely-positioned icon. Fixed at the token level (no transform on focus) in `index.css`.
- **Scroll position carried across pages** — `components/common/ScrollToTop.jsx` mounted in `AppRoutes.jsx` resets scroll on every route change.
- **Quick-actions backdrop click-through** — the blurred overlay was `pointer-events-none`; taps hit whatever was underneath. It now swallows the tap and only closes the menu (`BottomNav.jsx`); the redundant document-mousedown listener was removed.
- **Web push overhaul** (the big one). Symptom: partner only saw notifications when opening the app. Diagnosis via `backend/server.out.log`: `push → users=1 subs=0` — the partner had **no subscription rows**, so pushes never left the server; only the in-app socket path worked. Three structural fixes:
  1. `frontend/src/sw.js`: `pushsubscriptionchange` handler — re-subscribes in the background when the push service rotates the endpoint and reports it to the server.
  2. `POST /api/push/resubscribe` (`pushController.js`, mounted **before** auth middleware in `pushRoutes.js`) — the known old endpoint acts as the credential; the new endpoint inherits its owner.
  3. `hooks/usePush.js`: on every subscribe (including the silent one on each app open), detects subscriptions created under a mismatched VAPID key (sends bounce 403 forever and are never pruned) and replaces them.
  - **Still required to see it work in production**: deploy backend + frontend, then the partner opens the app once → Settings → Enable notifications → test with app closed. iOS only supports push from the **installed** PWA (iOS 16.4+).
- Earlier UI-consistency fixes folded into the re-skin: broken FAB shadow var, hardcoded grays, `bg-background/20` no-op class, danger/success one-off colors unified into tokens.

---

## 5. Operational gotchas (read before touching anything)

- **Editing `frontend/tailwind.config.js` breaks the running Vite dev server** — its Tailwind config cache goes stale and `index.css` 500s ("class does not exist"). Touching files does not recover it; fully restart `npx vite`. Production builds are unaffected.
- **The dev service worker can pin an old UI.** `vite.config.js` has `devOptions.enabled: true` (deliberate, for push testing), so a SW is registered on `localhost:5173` and may serve a cached shell. Fix: DevTools → Application → Service workers → Unregister + Clear site data, close all tabs. Quick check for fresh CSS: `getComputedStyle(document.documentElement).getPropertyValue('--danger')` → `"226 72 72"` (light).
- **Backend has no auto-reload** (`node server.js`). After backend edits, kill the process on port 5000 and restart. At handoff time it runs as a hidden background process (find it: `netstat -ano | findstr :5000`), with logs at `backend/server.out.log` / `server.err.log` — the `🔔 push → users=N subs=N sent=N failed=N` lines are the best push-delivery telemetry.
- **CORS allows only the configured origin** (`CLIENT_URL`, default `http://localhost:5173`). If Vite falls back to 5174 because 5173 is taken, the app breaks — free the port instead.
- **One letter per day** rule is enforced server-side and mirrored in the composer UI.
- Frontend deps added this cycle: `react-intersection-observer`.

## 6. Known limitations / possible next steps

- Event reminders use the **server's local timezone** for "tomorrow" (Render runs UTC — consider an explicit timezone).
- Shared booth (`BoothRoom.jsx`) has no zoom/fullscreen yet.
- README's Features section and API table are stale (Polaroids/Dreams are gone; `/api/ideas`, `/api/push/resubscribe`, notification paging, `/booth` flows are missing).
- Shuffle round state is per-mount (leaving the page resets the round) — acceptable by design.
- Installed home-screen icons refresh only when the PWA updates or is re-added.
