<<<<<<< HEAD
# The Warehouse GYM

`client/` public website + admin panel (React, Vite). `server/` API (Express, MongoDB). Both are ES modules.

## How saving works (always in this order)
1. Admin or staff clicks Save in the admin panel.
2. The server checks the input and the person's permission.
3. The server writes to MongoDB (one collection per feature). This is the permanent copy.
4. The server builds ONE complete `content.json` from all collections and uploads it to Cloudinary.
5. Visitors read only that file from the CDN. They never call the server or the database.
If step 4 fails, the data is still safe in MongoDB. The admin panel shows a warning, the server retries by itself
(every 2 minutes, and again when it starts), and the "Publish now" button publishes again.

## Run
1. `cd server && npm install`, copy `.env.example` to `.env` and fill it in.
2. `npm run check-db` (tests the MongoDB connection), then `npm run seed`, then `npm run dev`.
   The server prints the address of the public file. Put it in `client/.env` as `VITE_CONTENT_URL=...`
3. `cd client && npm install && npm run dev` (restart it whenever `.env` changes).
4. Public site: http://localhost:5173  Admin: http://localhost:5173/admin

## Endpoints (every write request needs the header `X-Requested-With: gym`)
| Area | Endpoints | Who |
|---|---|---|
| Login | POST `/api/auth/login`, `/google`, `/refresh`, `/logout`, `/forgot`, `/reset`, `/set-password`; GET `/me` | everyone |
| Team | GET `/api/staff`; POST `/invite`, `/verify`, `/resign`; PATCH, DELETE `/:id` | admins |
| Single sections | GET, PUT `/api/settings/:key` (brand, contact, social, offer, about, rating, plansNote, schedule) | admins, staff |
| List features | `/api/plans`, `/trainers`, `/timetable`, `/facilities`, `/faqs`, `/reviews`: GET `/`, POST `/`, PUT `/` (whole list), PUT `/:id`, DELETE `/:id` | admins, staff |
| Gallery (max 12) | GET, POST `/api/gallery`; DELETE `/api/gallery/:id`; POST `/api/uploads/signature` | admins, staff |
| Publishing | GET `/api/publish/status`; POST `/api/publish` (publish now); GET `/api/content` (all data from the database) | admins, staff |
| Health | GET `/api/health` (shows whether MongoDB is connected) | everyone |

`server/requests.http` has a ready example for each of these (VS Code "REST Client" extension).

## Project structure
server/src: `routes/` (URL -> function only), `controllers/` (what each route does), `validators/` (what is accepted),
`middleware/`, `services/` (publishing, email, OTP, Cloudinary, Google), `models/` (one per feature), `config/`, `utils/`.
client/src: `app/` (router), `pages/`, `features/` (site sections, admin panel), `components/`, `hooks/`, `services/`, `utils/`, `styles/`.

## Cloudinary layout
One folder (`CLOUDINARY_FOLDER`, default `warehouse-gym`): `gallery/` (max 12), `trainers/` and `content.json`.
Gallery photos are published as WebP and JPEG in two sizes (600 px grid, 1600 px viewer); the browser picks WebP when it can. Deleting a photo or trainer deletes the file. Abandoned uploads older than 1 hour are removed automatically.

## First admin and team rules
- The first admin is `ADMIN_EMAIL` in `server/.env` (created by `npm run seed`). There is no sign-up anywhere.
- Only admins add people (email + 6-digit code). Staff can edit content but cannot manage people.
- Added people log in with Google (same email) or a password (set-password link, or "Forgot password").
- At least one admin always remains.

## Security summary
- Every rule is enforced on the SERVER. Hiding a button in the admin panel is never the only protection.
- 8 public endpoints (health and the login flows). 40 need a login (admin or staff). 6 are admin only (all team management).
- Role and status are re-read from the database on every request, so removing or demoting someone works immediately.
- All input goes through strict schemas (unknown fields are rejected); database filters ignore operators; text is never rendered as HTML.
- Passwords: scrypt. Codes and tokens: stored only as hashes. Login is rate limited and locks after repeated failures.
- Cookies are httpOnly and Secure in production; every write needs a custom header (CSRF) and an allowed origin (CORS).
- Run `npm audit` in both folders before going live, and keep .env files out of Git.

## Logging in
A tiny "Login" link sits in the bottom-right corner of the website footer (it opens `/admin`). The login screen first asks
for "Admin login" or "Staff login". The account's real role is always checked by the server.
Forgot password works the same for both: email -> 6-digit code by email -> code + new password -> log in.

## Activity log (admins only)
Admin panel -> "Activity log": who changed what and when (old text -> new text), newest first, with filters by person, place and date.
It covers content changes, photos, team changes and manual publishing. It is stored in MongoDB (endpoint `GET /api/activity`, admins only),
is never written to content.json, and entries older than about 3 months delete themselves. Passwords and codes are never logged.

## Checks before handing a site to a client
- `cd client && npm run check:hardcoded` : fails if business details are typed inside the website code.
- `npm run build` also writes the real title, description and Google data into the page (`scripts/seo-snapshot.mjs`); set `VITE_CONTENT_URL` in the build settings.
- There is ONE phone number in the admin; the call links, the shown number and the WhatsApp links all follow it.

## Offer popups
Admin panel -> "Offer popups" (admins and staff): add up to 5 offers with a title, a big highlight (for example 20% OFF), details,
an optional WhatsApp button and an END date and time. Choose whether visitors see the end date and a countdown, and switch an offer off without deleting it.
Visitors see the offer as a popup (a card on a laptop, a sheet from the bottom on a phone), once per visit.
When the end time passes the offer is deleted from the database, removed from content.json and logged (see "system" in the Activity log):
the server does it at the exact second while it is awake, MongoDB's TTL index deletes it within about a minute even when the server sleeps,
and the website hides an ended offer by itself.

## Handover
See `HANDOVER.md` for everything a new chat or developer needs to reuse this project with a new public UI.
=======
# Fittribe-Fitness-Gym
Gym Websiite
>>>>>>> 8590f3038e700511707e4764220f0ebcf7dfbeec
