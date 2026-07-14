# 💗 Ourverse

A private, elegant, and magical web application for two people in a relationship to
collect their memories, letters, songs, dreams, and everything in between.

Built with the **MERN** stack (MongoDB, Express, React, Node.js) plus Cloudinary,
TanStack Query, Zustand, Tailwind CSS, and Framer Motion.

---

## ✨ Features

- **Private authentication** — exactly two accounts, no public registration
- **Welcome tour** — a one-time onboarding walkthrough, replayable anytime from Settings
- **Home** — animated orbit hero, days-together counter, a daily quote, "random memory" & "send hearts", upcoming plans, and bucketlist idea sparks
- **Timeline** — relationship milestones with photos, videos, and map locations
- **Us** — Memories and your shared Playlist together on one page:
  - _Memories_ — searchable photo/video gallery with tags, favorites, drag-reorder, editing, and a music-scored slideshow
  - _Playlist_ — a shared soundtrack of YouTube songs, with shuffle
- **Photo Booth** — a camera booth (filters, 1×/2×/3× zoom, fullscreen) feeding a strip editor with designed templates & fonts; a live **shared booth** (two devices over WebRTC) to pose together from anywhere; and a pinboard **Strip Wall** gallery
- **Letters** — envelope-styled letters (one a day) with all/received/sent filters + search; unread letters arrive **sealed with a wax seal** and drive an unread badge, and opening one breaks the seal
- **Voice Notes** — record or upload voice messages with playback
- **Bucketlist** — pitch ideas that "seal" onto the list once **both** partners heart them; **nudge** your partner to heart an idea
- **Calendar** — shared plans with details and "coming up tomorrow" reminders
- **Notifications** — real-time in-app (Socket.IO) **plus Web Push** so they arrive with the app closed; infinite-scrolling history
- **Installable PWA** — add to home screen, offline app shell, and push notifications
- **Global search** across memories, letters, songs, and timeline
- **Settings** — light/dark theme, profile & avatar, relationship start date, and install/notification controls
- **Neobrutalist pastel design** — flat pastels, thick ink outlines, hard offset shadows, and spring-based Framer Motion, in light or dark

---

## 🗂 Project Structure

```
our-universe/
├── backend/     # Node.js + Express + MongoDB API
└── frontend/    # React (Vite) + Tailwind CSS client
```

See `backend/README.md` and `frontend/README.md` (below) for details, or the
per-folder structure inside each directory.

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites

- Node.js 18+
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A free [Cloudinary](https://cloudinary.com) account (for media uploads)

### 2. Backend setup

```bash
cd backend
cp .env.example .env
# fill in .env with your MongoDB URI, JWT secret, Cloudinary keys, and the two users
npm install
npm run seed   # creates the two user accounts (hashed passwords)
npm run dev    # starts the API on http://localhost:5000
```

### 3. Frontend setup

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api
npm install
npm run dev    # starts the app on http://localhost:5173
```

### 4. Log in

Use the username/password you set as `USER1_USERNAME` / `USER1_PASSWORD` (or `USER2_*`)
in `backend/.env`.

---

## 🔐 Environment Variables

### backend/.env

| Variable | Description |
|---|---|
| `PORT` | Port the API listens on (Render sets this automatically in production) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign JWTs |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `30d` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials |
| `CLOUDINARY_UPLOAD_PRESET_IMAGE` / `CLOUDINARY_UPLOAD_PRESET_VIDEO` | _Optional_ signed upload presets (e.g. `ou_media` / `ou_video`); leave blank to upload originals unchanged |
| `CLIENT_URL` | Frontend origin(s) allowed by CORS, comma-separated for multiple |
| `USER1_USERNAME` / `USER1_PASSWORD` / `USER1_NAME` | First partner's login credentials |
| `USER2_USERNAME` / `USER2_PASSWORD` / `USER2_NAME` | Second partner's login credentials |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Web Push (PWA notifications) key pair — generate with `npx web-push generate-vapid-keys`. Leave blank to disable push |
| `VAPID_SUBJECT` | Contact URI sent with pushes, e.g. `mailto:hello@our-universe.app` |
| `SELF_PING_URL` | _Optional_ base URL self-pinged every ~14 min to keep a free-tier Render instance awake (falls back to Render's auto `RENDER_EXTERNAL_URL`) |
| `NODE_ENV` | `development` or `production` |

### frontend/.env

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API, e.g. `http://localhost:5000/api` |

---

## 🌱 Seeding the two accounts

The app has **no signup page** — only two accounts exist, created once via:

```bash
cd backend
npm run seed
```

This reads `USER1_*` / `USER2_*` from `.env`, hashes the passwords with bcrypt, and
inserts the users into MongoDB. Running it again skips users that already exist,
so it's safe to re-run.

---

## 📡 API Documentation

Base URL: `{VITE_API_URL}` (e.g. `http://localhost:5000/api`)

All endpoints except `/auth/login` and `/health` require a header:

```
Authorization: Bearer <JWT token>
```

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | `{ username, password }` → `{ token, user }` |
| GET | `/auth/me` | Get the current logged-in user |
| POST | `/auth/logout` | Logout (client discards token) |

### Memories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/memories?type=&tag=&favorite=&search=&page=&limit=` | Paginated list |
| GET | `/memories/:id` | Get one memory |
| POST | `/memories` | Create a memory |
| PATCH | `/memories/:id` | Update a memory |
| DELETE | `/memories/:id` | Delete a memory (and its Cloudinary file) |
| PATCH | `/memories/:id/favorite` | Toggle favorite |

### Timeline

| Method | Endpoint | Description |
|---|---|---|
| GET | `/timeline` | List all timeline events, sorted by date |
| GET | `/timeline/:id` | Get one event |
| POST | `/timeline` | Create an event |
| PATCH | `/timeline/:id` | Update an event |
| DELETE | `/timeline/:id` | Delete an event |

### Polaroids

| Method | Endpoint | Description |
|---|---|---|
| GET | `/polaroids` | List all polaroids (pinned first, then by order) |
| POST | `/polaroids` | Create a polaroid |
| PATCH | `/polaroids/:id` | Update a polaroid |
| DELETE | `/polaroids/:id` | Delete a polaroid |
| PATCH | `/polaroids/:id/pin` | Toggle pinned |
| PATCH | `/polaroids/reorder` | `{ order: [{ id, order }] }` — bulk reorder |

### Letters

| Method | Endpoint | Description |
|---|---|---|
| GET | `/letters?draft=true|false` | List letters |
| GET | `/letters/:id` | Get one letter |
| POST | `/letters` | Create a letter |
| PATCH | `/letters/:id` | Update a letter |
| DELETE | `/letters/:id` | Delete a letter |
| PATCH | `/letters/:id/favorite` | Toggle favorite |
| PATCH | `/letters/:id/pin` | Toggle pinned |

### Voice Notes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/voice-notes` | List voice notes |
| POST | `/voice-notes` | Create a voice note |
| PATCH | `/voice-notes/:id` | Update a voice note |
| DELETE | `/voice-notes/:id` | Delete a voice note |

### Songs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/songs` | List songs |
| POST | `/songs` | Create a song |
| PATCH | `/songs/:id` | Update a song |
| DELETE | `/songs/:id` | Delete a song |

### Dreams

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dreams` | List dreams |
| POST | `/dreams` | Create a dream |
| PATCH | `/dreams/:id` | Update a dream |
| DELETE | `/dreams/:id` | Delete a dream |
| PATCH | `/dreams/:id/complete` | Toggle completion |

### Uploads / Stats / Search / Users

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload` | `multipart/form-data`, field `file` → `{ url, publicId, resourceType, duration }` |
| GET | `/stats` | Relationship-wide statistics for the Home page |
| GET | `/search?q=` | Global search across memories, timeline, letters, songs, polaroids |
| GET | `/users` | Both partner profiles |
| PATCH | `/users/me` | Update own profile (name, avatar, accentColor, relationshipStartDate) |

All responses follow the shape:

```json
{ "success": true, "message": "...", "data": { ... } }
```

or on error:

```json
{ "success": false, "message": "...", "errors": null }
```

---

## 🛰 Deployment

### Backend → Render.com

1. Push this repo to GitHub.
2. On Render: **New → Web Service**, connect the repo, set **Root Directory** to `backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all variables from `backend/.env.example` under **Environment**.
   - Render automatically provides `PORT` — the app already reads `process.env.PORT`.
   - Set `CLIENT_URL` to your Netlify domain (e.g. `https://our-universe.netlify.app`).
   - Set `NODE_ENV=production`.
6. Deploy. After the service is live, run the seed script once via Render's **Shell** tab:
   ```bash
   npm run seed
   ```

### Frontend → Netlify

1. On Netlify: **Add new site → Import an existing project**, connect the repo.
2. **Base directory**: `frontend`
3. **Build command**: `npm run build`
4. **Publish directory**: `frontend/dist`
5. Add environment variable:
   - `VITE_API_URL=https://your-backend.onrender.com/api`
6. The included `frontend/public/_redirects` file (`/* /index.html 200`) ensures
   React Router works correctly on all routes/refreshes.
7. Deploy.

### Post-deploy checklist

- [ ] Backend `/api/health` returns `200`
- [ ] `CLIENT_URL` on Render matches the live Netlify URL exactly (no trailing slash)
- [ ] `VITE_API_URL` on Netlify points to the Render backend `+ /api`
- [ ] Both users seeded and able to log in
- [ ] Cloudinary uploads working end-to-end

---

## 🧱 Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, bcryptjs, jsonwebtoken, dotenv, cors, Helmet,
express-rate-limit, Cloudinary, Multer, nodemon.

**Frontend:** React (Vite), Tailwind CSS, TanStack Query, Zustand, Immer, Framer Motion,
date-fns, react-hot-toast, react-tooltip, lucide-react, react-router-dom, React Leaflet.

---

Made with 💗 for two people, forever adding to their universe.
