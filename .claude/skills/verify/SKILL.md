---
name: verify
description: How to run and drive Our Universe (Vite React frontend + Express backend) to verify frontend changes end-to-end in a real browser.
---

# Verifying Our Universe changes

## Servers
- Backend: `cd backend && node server.js` — port 5000, connects to a **real MongoDB Atlas DB** (not a test DB).
- Frontend: `cd frontend && npx vite` — port 5173, HMR.
<!-- - Both are often **already running** from the user's dev session (EADDRINUSE = use the running ones; Vite HMR means uncommitted changes are already live). -->

## Driving the app headlessly
No Playwright in the repo. Works well: `npm install puppeteer-core` in the scratchpad and launch system Edge:
`C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`, `headless: true`, viewport 1280×900.

## Login
All pages except `/login` are behind auth. Real credentials are `USER1_USERNAME` / `USER1_PASSWORD` in `backend/.env` — read them at runtime in the script; never print them. Drive the real form: `input[placeholder="Username"]`, `input[placeholder="Password"]`, `button[type="submit"]`; success navigates to `/`.

## Useful flows / selectors
- `/memories`: grid cards `[role="button"][aria-label^="View"]` open **MediaLightbox** (`[aria-label="Close viewer"]`, Escape closes). Hover-revealed `[aria-label="Delete memory"]` opens **ConfirmDialog** (a `Modal`, `[role="dialog"]`).
- Overlay scroll lock lives in `frontend/src/hooks/useOverlay.js` (shared by Modal, ConfirmDialog, MediaLightbox, BottomSheet).

## Gotchas
- **Real data**: the DB and Cloudinary media are the user's private content. Read-only interactions only — never click a confirm/Delete button, never submit forms; close dialogs with Cancel or Escape.
- Login is rate-limited (express-rate-limit) — don't retry in a loop.
- With little content the desktop page barely scrolls; scrollable range may be only ~100px at 1280×900.
