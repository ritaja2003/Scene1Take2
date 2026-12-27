<div align="center">

# 🎬 Scene1Take2

### *Every Story Deserves Its Spotlight.*

**The professional networking & portfolio platform for film, television and theatre.**
LinkedIn, rebuilt for the people in front of and behind the camera.

![Scene1Take2 landing page](docs/screenshots/landing-hero.jpg)

</div>

---

## Contents

- [Product vision](#product-vision)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Database setup](#database-setup)
- [Running the backend](#running-the-backend)
- [Running the frontend](#running-the-frontend)
- [Authentication workflow](#authentication-workflow)
- [Google Authenticator setup](#google-authenticator-setup)
- [Media uploads (Cloudinary)](#media-uploads-cloudinary)
- [API documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Roadmap](#roadmap)

---

## Product vision

Talent in the entertainment industry is still discovered through scattered links, PDFs and word of mouth.
Scene1Take2 is one centralised ecosystem where **actors, directors, producers and writers** present their work the way the
industry actually evaluates it — reels first, credits clear, availability honest — and where they can discover each other.

Version 1 focuses on the foundation: **secure accounts, onboarding, profession-specific professional profiles, portfolios,
and showcasing work.**

## Features

### Cinematic landing page
- Full-screen hero with a **cinematic background slideshow** that changes every **10 seconds** with a slow **crossfade**, a
  gentle "camera push", dark grade, vignette, letterbox and animated film grain.
- The five scenes (*Event Horizon*, *Dust Horizon*, *The Picture House*, *Tidal World*, *Nebula Drift*) are **original,
  procedurally rendered canvas compositions** inspired by the atmosphere of space epics — **no copyrighted footage** and no
  external assets. Licensed or royalty-free MP4 clips can be swapped in via `VITE_HERO_VIDEOS`.
- Pauses when off-screen or in a background tab, and respects `prefers-reduced-motion`.
- Sections: How It Works · For Every Creative · Featured Talent · Discover Opportunities · CTA · Footer.

### Accounts & security
- Signup with full name, email, password + confirmation, **password visibility toggle**, **live strength meter**, inline
  validation that mirrors the server's rules, and clear error handling.
- **Mandatory two-factor authentication** with **Google Authenticator–compatible TOTP** (QR code + manual setup key).
- **10 one-time recovery codes** (hashed at rest), downloadable/copyable, regenerable from Settings.
- Login: email + password → TOTP (or recovery code) → session. **Remember me** = 30-day persistent cookie.
- **Forgot password** without email infrastructure: prove possession of the authenticator (or a recovery code) and set a new password. All other sessions are revoked.
- JWT in an **httpOnly, SameSite=Lax cookie**; bcrypt (cost 12); TOTP secrets **AES-256-GCM encrypted** at rest; TOTP
  **replay protection**; **account lockout** after 5 failed passwords; **rate limiting** on auth endpoints; helmet security
  headers & CSP; "sign out of all devices".
- Protected routes on both client and server.

### Onboarding
1. Core details: full name, age, profession (dropdown), profile picture, location, short bio.
2. Redirects to a **dedicated setup experience for the chosen profession** (craft details, showreel, currently seeking).
Everything is editable later from **Edit Profile** (including switching profession).

### Profession-specific profiles
| | Actor | Director | Producer | Writer |
|---|---|---|---|---|
| Header | photo, name, age, location, bio, skills, languages, contact, representation | + years of experience, genres, specialisation | + production company, experience, genres | + genres, languages, writing specialisations |
| Showreel | ✅ uploads & YouTube/Vimeo embeds, multiple reels, featured reel | ✅ Director's reel | – | – |
| Work | **My Work** — short/feature films, theatre, ads, TV, photoshoots… | **My Work** — films, documentaries, ads, music videos, theatre | **Productions** — previous & current | **My Work** — screenplays, scripts, series concepts, published work (PDF uploads) |
| Experience | Past Experience (project, production house, director, role, dates) | Past Experience | Past Experience | Writing Credits |
| Currently Seeking | auditions, TV, theatre, shorts, web series, ads, collaborations | actors, screenwriters, producers, DPs, editors, teams | actors, directors, writers, crew, funding partners, co-producers | directors, producers, production houses, collaborations |
| Extras | Skills & Expertise, playing age, height, agent details | At a glance | At a glance | At a glance |

Owners get **Edit Profile · Upload Work · Add Experience · Update Availability** actions, plus inline edit/delete on every item.

### Portfolio management
- Portfolio entries: title, description, category (per profession), role/credit, year, status, multiple media (images,
  uploaded video, YouTube/Vimeo embeds, PDFs for writers), external links, featured flag.
- Category filter, poster-style cards (with generated artwork when no image), and a media viewer.
- **Explore Talent** directory (public cards, search, profession filters, pagination); full profiles require sign-in.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS v4, Framer Motion, React Router 8, lucide icons |
| Backend | Node.js 20+, Express 5, REST, zod validation, helmet, express-rate-limit, multer |
| Database | MongoDB 7 + Mongoose 9 |
| Auth | JWT (httpOnly cookie), bcryptjs, **otplib** (actively maintained, RFC 6238 TOTP; a modern replacement for the unmaintained Speakeasy), qrcode |
| Media | Cloudinary (local-disk fallback for development) |
| Testing | Vitest, Supertest, mongodb-memory-server, Testing Library, Playwright (E2E checks) |

## Project structure

```
Scene1Take2/
├── client/                      # React + Vite + TS frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/            # AuthLayout, TwoFactorSetup, RecoveryCodes
│   │   │   ├── cinema/          # CinematicBackdrop, SceneCanvas, scenes/* (procedural hero scenes)
│   │   │   ├── landing/         # Hero, HowItWorks, ForEveryCreative, FeaturedTalent, Opportunities, FinalCta
│   │   │   ├── layout/          # Navbar, Footer, PublicLayout
│   │   │   ├── profile/         # Header, Showreel, Portfolio, Experience, Seeking, Details, per-profession layouts
│   │   │   └── ui/              # Design-system primitives (Button, Field, Modal, OtpInput, Upload, TagInput…)
│   │   ├── context/             # Auth, Meta (profession vocabularies), Toasts
│   │   ├── hooks/ lib/          # api client, types, validation, formatting, profession config
│   │   ├── pages/               # Landing, Signup, Login, ForgotPassword, Onboarding, ProfessionSetup,
│   │   │                        # ProfilePage, EditProfile, Explore, Settings, legal/*, NotFound
│   │   ├── routes/guards.tsx    # ProtectedRoute / GuestRoute
│   │   └── styles/index.css     # Design tokens (Tailwind v4 @theme)
│   └── vite.config.ts
├── server/                      # Express REST API
│   ├── src/
│   │   ├── config/              # env, db, cloudinary
│   │   ├── constants/           # profession vocabularies (single source of truth)
│   │   ├── controllers/         # auth, profile, portfolio, experience, media, meta
│   │   ├── middleware/          # auth, validate (zod), upload, rate limits, errors
│   │   ├── models/              # User, Profile, Portfolio, Experience, Seeking
│   │   ├── routes/              # /api/auth, /api/me, public routes
│   │   ├── services/            # token, totp, crypto, media, profile
│   │   └── validators/          # zod schemas
│   ├── scripts/seed.js          # demo data
│   └── tests/                   # Vitest + Supertest integration tests
├── docs/screenshots/
├── docker-compose.yml           # local MongoDB
├── .env.example
└── package.json                 # npm workspaces + root scripts
```

## Getting started

**Prerequisites:** Node.js ≥ 20, npm ≥ 10, and MongoDB (Docker, a local install, or MongoDB Atlas).

```bash
git clone https://github.com/<your-account>/Scene1Take2.git
cd Scene1Take2
npm install                 # installs client + server (npm workspaces)
cp .env.example .env        # then fill in the secrets (see below)
npm run db:up               # optional: starts MongoDB 7 in Docker on :27017
npm run seed                # optional: demo profiles for every profession
npm run dev                 # API on :5000 and web app on :5173
```

Open **http://localhost:5173**.

## Environment variables

All configuration lives in a single **repository-root `.env`** (read by both the API and Vite). See [`.env.example`](.env.example).

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | | `development` / `production` |
| `PORT` | | API port (default `5000`) |
| `CLIENT_URL` | prod | Allowed browser origin(s) for CORS, comma-separated |
| `PUBLIC_API_URL` | | Public API URL, used to build absolute URLs for local uploads when the client is hosted elsewhere |
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Long random string for signing JWTs |
| `JWT_EXPIRES_IN` | | Default session lifetime (`7d`) |
| `TOTP_ENCRYPTION_KEY` | ✅ | 64 hex chars (32 bytes), or any random secret of 32+ characters — encrypts TOTP secrets at rest. **Changing it invalidates every enrolment.** |
| `TOTP_ISSUER` | | Name shown in the authenticator app (`Scene1Take2`) |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | prod | Cloudinary credentials; if empty, uploads go to `server/uploads` (dev only) |
| `CLOUDINARY_FOLDER` | | Folder prefix in Cloudinary (`scene1take2`) |
| `VITE_API_URL` | | API base URL for the browser when hosted separately (empty in dev — Vite proxies `/api`) |
| `VITE_HERO_VIDEOS` | | Optional comma-separated URLs of **licensed** MP4 clips to use instead of the procedural hero scenes |
| `VITE_CONTACT_EMAIL` | | Address used on the Contact page |

Generate secrets:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"   # JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"         # TOTP_ENCRYPTION_KEY
```

In development the API falls back to built-in dev secrets if these are missing; **in production it refuses to start without them.**

## Database setup

- **Docker (recommended locally):** `npm run db:up` (uses `docker-compose.yml`, data persisted in a named volume). Stop with `npm run db:down`.
- **MongoDB Atlas:** create a free cluster, add a database user, allow your IP, and set
  `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/scene1take2?retryWrites=true&w=majority`.
- Indexes are created automatically by Mongoose on startup.

**Collections**

| Model | Key fields |
|---|---|
| `User` | name, email (unique), passwordHash, username (slug), profession, age, avatar, coverImage, location, headline, bio, contact, socials, onboardingComplete, twoFactor { enabled, secret🔒, pendingSecret🔒, lastUsedStep, recoveryCodes🔒 }, tokenVersion, lockout fields, timestamps |
| `Profile` (1:1 User) | profession, skills, languages, genres, specializations, yearsExperience, showreels[], playingAge, heightCm, representation, productionCompany |
| `Portfolio` (N:1 User) | title, description, category, role, year, status, media[] { url, publicId, kind, provider }, externalLinks[], featured, order |
| `Experience` (N:1 User) | project, organization, director, role, description, startDate, endDate, current |
| `Seeking` (1:1 User) | categories[], description, availability |

🔒 = never selected by default and never serialised to clients.

**Demo data:** `npm run seed` creates one demo profile per profession (`amara@`, `julian@`, `priya@`, `elias@demo.scene1take2.dev`). The
script prints the shared password and the TOTP secret to add to your authenticator. `npm run seed -- --reset` recreates them.
The seed refuses to run in production.

## Running the backend

```bash
npm run dev -w server     # nodemon, http://localhost:5000
npm start -w server       # plain node
npm test -w server        # integration tests (in-memory MongoDB)
```

## Running the frontend

```bash
npm run dev -w client     # Vite dev server, http://localhost:5173 (proxies /api and /uploads to :5000)
npm run build -w client   # type-check + production build to client/dist
npm test -w client        # unit/component tests
npm run lint -w client    # oxlint
```

## Authentication workflow

```
SIGNUP
  POST /api/auth/register ─────────► account created (2FA off), returns short-lived stepToken (purpose: 2fa-setup, 15 min)
  POST /api/auth/2fa/setup ────────► generates TOTP secret (stored encrypted as "pending"), returns QR + manual key
  POST /api/auth/2fa/verify {code} ► verifies code → activates 2FA → returns 10 recovery codes + sets session cookie
  → client shows recovery codes → /onboarding → /onboarding/:profession → /p/:username

LOGIN
  POST /api/auth/login ────────────► password check (lockout after 5 failures)
        ├─ 2FA enabled  → { next: "2fa-verify", stepToken (purpose: mfa, 5 min) }
        └─ 2FA not set  → { next: "2fa-setup",  stepToken }  (resume interrupted signup)
  POST /api/auth/login/verify {code | recoveryCode, remember} ► session cookie (1 day, or 30 days with "remember me")

RECOVERY
  POST /api/auth/password/reset {email, code | recoveryCode, password} ► new password, all sessions revoked
```

- Step tokens are single-purpose JWTs: a signup or MFA token can **never** be used as a session.
- Sessions are JWTs in the `s1t_session` httpOnly cookie, invalidated server-side by bumping `tokenVersion`
  (password change/reset, "sign out of all devices").
- A TOTP code is accepted within ±30 s and only once (the last used time-step is stored).

## Google Authenticator setup

For users:
1. Install **Google Authenticator** (or Authy, 1Password, Microsoft Authenticator…).
2. During signup, tap **+ → Scan a QR code** and scan the code shown, or enter the setup key manually.
3. Type the 6-digit code to activate. **Save the recovery codes** somewhere safe.
4. On every sign-in, enter the current code from the app. Lost your phone? Use a recovery code, then generate new ones in
   **Account & security**.

For operators: set `TOTP_ENCRYPTION_KEY` once and keep it safe (e.g. in your host's secret manager). Rotating it requires
users to re-enrol. Make sure server clocks are NTP-synchronised.

## Media uploads (Cloudinary)

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. In **Console → Dashboard / API Keys**, copy *Cloud name*, *API Key* and *API Secret* into `CLOUDINARY_*` in `.env`.
3. Restart the API — the startup log shows `media storage: Cloudinary`.

Uploads go through the API (`POST /api/media/upload?kind=image|video|document`), which enforces:
images (JPG/PNG/WebP/GIF, 10 MB), videos (MP4/MOV/WebM, 150 MB), documents (PDF, 20 MB); MIME allow-lists **plus
magic-byte sniffing**; authentication; and rate limits. Images are capped to 2400 px with automatic quality. Removing an
item also deletes its stored media. Without Cloudinary, files are stored in `server/uploads/` — **development only**.

## API documentation

Base URL: `/api`. JSON in/out. Errors: `{ "error": { "message": string, "fields"?: { [field]: message } } }`.
🔐 = requires a session cookie (or `Authorization: Bearer <token>`).

### Auth
| Method | Path | Body | Description |
|---|---|---|---|
| POST | `/auth/register` | `name, email, password, confirmPassword` | Create account → `{ stepToken, user }` |
| POST | `/auth/2fa/setup` | `stepToken` | Start enrolment → `{ qrCode, otpauthUrl, manualKey }` (idempotent until activated) |
| POST | `/auth/2fa/verify` | `stepToken, code` | Activate 2FA → `{ user, recoveryCodes }` + session cookie |
| POST | `/auth/login` | `email, password, remember?` | → `{ next: "2fa-verify" \| "2fa-setup", stepToken }` |
| POST | `/auth/login/verify` | `stepToken, code \| recoveryCode, remember?` | → `{ user, recoveryCodesRemaining }` + session cookie |
| POST | `/auth/password/reset` | `email, code \| recoveryCode, password, confirmPassword` | Reset password with 2FA proof |
| POST 🔐 | `/auth/password/change` | `currentPassword, password, confirmPassword` | Change password |
| GET 🔐 | `/auth/me` | | Current user |
| GET | `/auth/session` | | Current user or `{ user: null }` |
| GET 🔐 | `/auth/2fa/status` | | `{ enabled, enabledAt, recoveryCodesRemaining }` |
| POST 🔐 | `/auth/2fa/recovery-codes` | `code` | Regenerate recovery codes |
| POST | `/auth/logout` | | Clear session cookie |
| POST 🔐 | `/auth/logout-all` | | Revoke all sessions |

### My profile (🔐)
| Method | Path | Description |
|---|---|---|
| POST | `/me/onboarding` | `name, age, profession, location, bio, avatar?` |
| GET | `/me/profile` | Full bundle `{ user, profile, portfolio, experience, seeking }` |
| PATCH | `/me` | Basics: `name, age, profession, location, headline, bio, avatar, coverImage, contact, socials` |
| PATCH | `/me/profile` | Profession-specific fields (validated per profession) |
| POST | `/me/showreels` | `title, url, provider?, publicId?` (YouTube/Vimeo links auto-embedded) |
| PATCH | `/me/showreels/:id/primary` | Feature a showreel |
| DELETE | `/me/showreels/:id` | Remove a showreel |
| GET / PUT | `/me/seeking` | `categories[], description, availability` |
| GET / POST | `/me/portfolio` | List / create portfolio items |
| PUT / DELETE | `/me/portfolio/:id` | Update / delete (owner only) |
| PUT | `/me/portfolio/order` | `{ ids: [] }` reorder |
| GET / POST | `/me/experience` | List / create |
| PUT / DELETE | `/me/experience/:id` | Update / delete (owner only) |

### Public & shared
| Method | Path | Description |
|---|---|---|
| GET | `/meta` | Profession vocabularies (categories, seeking options, suggestions, upload limits) |
| GET | `/talent?profession=&q=&page=&limit=` | Public directory cards (limited fields) |
| GET 🔐 | `/profiles/:username` | Full profile bundle |
| POST 🔐 | `/media/upload?kind=image\|video\|document` | Multipart `file` → `{ asset }` |
| GET | `/health` | Health check |

## Testing

```bash
npm test              # server + client
```

- **Server (26 integration tests):** registration validation, bcrypt hashing, 2FA enrolment (QR, encryption at rest, idempotent and
  concurrent setup), login + TOTP, replay protection, recovery codes, lockout, password reset/change & session revocation,
  protected routes, onboarding, per-profession validation, showreels, seeking, portfolio/experience CRUD with ownership checks,
  the talent directory and upload validation (including spoofed files). Uses `mongodb-memory-server`; set
  `MONGOMS_SYSTEM_BINARY=/path/to/mongod` to use a local `mongod` instead of downloading one.
- **Client (11 tests):** validation & formatting helpers, OTP input (typing, paste, auto-submit), password toggle and strength meter.
- **End-to-end:** the full journey (signup → QR → recovery codes → onboarding → actor setup → upload work → add experience →
  availability → edit → sign out → sign in with TOTP → explore) was verified in Chromium with Playwright.

## Deployment

### One-click deploy to Render (free)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/ritaja2003/Scene1Take2)

The repository includes a [`render.yaml`](render.yaml) blueprint: one free web service builds the React app and serves it
together with the API from a single `https://<name>.onrender.com` URL. `JWT_SECRET` and `TOTP_ENCRYPTION_KEY` are generated
by Render automatically.

1. **Create the database (MongoDB Atlas, free):** at [mongodb.com/atlas](https://www.mongodb.com/atlas) create a free **M0** cluster,
   then a database user (*Database Access*). Under *Network Access* add **`0.0.0.0/0`** (Render's free plan has no fixed IP).
   Click **Connect → Drivers** and copy the connection string, replace `<password>`, and add the database name before `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/scene1take2?retryWrites=true&w=majority`
2. **Get Cloudinary keys (free, recommended):** from the [Cloudinary console](https://console.cloudinary.com) copy *Cloud name*,
   *API Key* and *API Secret*. Without them, uploaded photos are lost whenever the free server restarts.
3. **Deploy:** click the button above, sign in to Render with GitHub, and paste `MONGODB_URI` and the three `CLOUDINARY_*` values when asked.
   Click **Apply**. The first build takes a few minutes; your live link is shown at the top of the service page.

Notes: the free plan sleeps after 15 minutes without visits, so the first visit afterwards takes about a minute to wake up.
To load the demo profiles into the live database, run `MONGODB_URI="<your Atlas URI>" npm run seed` from your computer.

### Other hosts

**Single service:** build the client, then run the API in production mode. It serves `client/dist` and the API from one origin:

```bash
npm ci --include=dev && npm run build
NODE_ENV=production npm start
```

Set `MONGODB_URI`, `JWT_SECRET`, `TOTP_ENCRYPTION_KEY`, `CLIENT_URL` (your public URL) and the `CLOUDINARY_*` variables on the host
(Railway, Fly.io…). Serve over **HTTPS** (secure cookies are enabled in production).

**Split hosting:** deploy `client/dist` to a static host (Vercel, Netlify) with `VITE_API_URL` pointing to the API, and set
`CLIENT_URL` on the API to the static site's origin. Because the session cookie is `SameSite=Lax`, the API and the web app
should share a registrable domain (e.g. `app.scene1take2.com` and `api.scene1take2.com`).

## Screenshots

| | |
|---|---|
| ![Hero — Event Horizon](docs/screenshots/landing-hero.jpg) | ![Hero — Dust Horizon](docs/screenshots/landing-hero-dust.jpg) |
| ![Landing sections](docs/screenshots/landing-sections.jpg) | ![Hero — The Picture House](docs/screenshots/landing-hero-picture-house.jpg) |
| ![Signup](docs/screenshots/signup.jpg) | ![Google Authenticator setup](docs/screenshots/two-factor-setup.jpg) |
| ![Recovery codes](docs/screenshots/recovery-codes.jpg) | ![Login — 2FA](docs/screenshots/login-2fa.jpg) |
| ![Actor setup](docs/screenshots/actor-setup.jpg) | ![Actor profile](docs/screenshots/actor-profile.jpg) |
| ![Actor profile sections](docs/screenshots/actor-profile-sections.jpg) | ![Upload work](docs/screenshots/upload-work.jpg) |
| ![Writer profile](docs/screenshots/writer-profile.jpg) | ![Explore talent](docs/screenshots/explore.jpg) |

<p align="center"><img src="docs/screenshots/mobile.jpg" width="300" alt="Mobile" /></p>

## Roadmap

- **Opportunities board:** post and apply to auditions, script calls and crew calls, matched to "Currently Seeking".
- **Connections & messaging** between members.
- **Verified credits** and production company pages.
- Transactional email (verification, notifications) and email-based password reset as an alternative to 2FA recovery.
- Rich search (filters by skills, languages, playing age, location radius).
- Drag-and-drop portfolio ordering in the UI (API already supports `PUT /me/portfolio/order`).
- Profile visibility controls, analytics ("who viewed my profile"), and moderation tools.
- CI pipeline (GitHub Actions) running lint, type-check and both test suites.

---

<p align="center"><em>Lights. Camera. Connect.</em></p>
