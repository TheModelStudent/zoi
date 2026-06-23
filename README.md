# Zoi 🌱

A modern, dark-themed **full-stack productivity app** — habits, tasks, notes, thoughts and self-care in one calm, animated workspace, backed by a **Node + Express + SQLite** server with real accounts, secure sessions and **cross-device sync**.

![stack](https://img.shields.io/badge/stack-Node%20·%20Express%20·%20SQLite-7c5cff) ![frontend](https://img.shields.io/badge/frontend-vanilla%20JS%20·%20no%20build-4ad6c8) ![security](https://img.shields.io/badge/security-bcrypt%20·%20helmet%20·%20rate--limit-34d399)

---

## ✨ Features

### Productivity
- **Tasks** — two categories: **Recurring** (daily / chosen days / _X-per-week_, logged per-day with a streak) and **Regular** (a **one-time** task, or one that **repeats N times before ending**). Per-task **icons**, **#tags**, a **priority** picker, **subtask checklists** with progress, and a **calendar** view.
- **Habits** — streaks, longest-streak, 30-day rate, heatmaps & charts; check-off / measurable-count / checklist habits; tags & reminders.
- **Thought Parking**, Notion-style **Notes** (slash commands), **Self-care** (water · food · sleep · exercise), and a stats **Dashboard**.
- Light/dark themes, accent palettes, 3 languages (EN/DE/HI), motion/ambient toggles, JSON export/import.

### Accounts, security & sync
- **Email + password accounts** (bcrypt) as the primary method, with **secure httpOnly sessions**, **remember-me**, **sliding expiration/renewal**, and **logout**.
- **Account Settings** — view profile, update name & email, **change password**, **delete account**.
- **Password reset** and **email verification** flows (token-based; see _Recovery_ below).
- **Continue with Google** (real server-side ID-token verification when configured) and **Apple** (scaffold) + **guest** mode.
- **Cross-device sync** — data lives in the server DB and follows you to any device.
- Helmet security headers + CSP, **rate limiting** on auth, origin-checked CSRF defense, input validation, automatic DB backups, structured logging.
- **Offline-friendly:** if no backend is reachable (static host / `file://`) it falls back to local (`localStorage`) mode.

---

## 🏗️ Architecture

```
server.js                Express app: helmet/CSP, rate-limit, CSRF guard, /api,
                         static SPA, SPA fallback, error handler, logging
backend/
  db.js                  better-sqlite3 connection, schema, migrations, data access
  auth.js                bcrypt, sessions (remember + renewal), reset/verify tokens,
                         Google ID-token verification
  routes.js              /api/auth/* and /api/data (validated, rate-limited, logged)
  validate.js            input validation & sanitization
  logger.js              minimal structured logger
  backup.js              periodic online SQLite backups (keep last N)
public/                  the entire client (only this directory is served)
  index.html
  css/styles.css
  js/api.js              fetch client + backend auto-detection
  js/store.js            local store + cloud sync (debounced, last-write-wins)
  js/auth.js             cloud-aware auth (+ local fallback)
  js/app.js · icons.js · i18n.js · charts.js · foods.js · views/*
data/zoi.db              SQLite database (gitignored; path configurable)
```

Each account's app state is stored as **one JSON document per user** (`app_data` table). The client loads it on sign-in and saves it back (debounced) on every change — simple, robust, and a perfect fit for a single-user-per-account productivity app.

### Database schema

| Table | Columns | Purpose |
| ----- | ------- | ------- |
| `users` | `id, email (unique), name, password_hash, provider, email_verified, created_at` | Accounts |
| `sessions` | `token_hash (pk), user_id, remember, created_at, expires_at` | Login sessions (token stored hashed) |
| `app_data` | `user_id (pk), data (JSON), updated_at` | Per-account sync document |
| `auth_tokens` | `token_hash (pk), user_id, kind ('reset'\|'verify'), created_at, expires_at, used` | One-time recovery/verification tokens |

Foreign keys cascade on user deletion, so removing an account erases all of its data.

---

## 🔌 API

| Method | Route | Auth | Purpose |
| ------ | ----- | :--: | ------- |
| `POST` | `/api/auth/signup` | – | Create account `{name,email,password,remember,data?}` |
| `POST` | `/api/auth/login` | – | Email + password login `{email,password,remember}` |
| `POST` | `/api/auth/oauth` | – | Google/Apple bridge (Google token verified when configured) |
| `POST` | `/api/auth/logout` | – | Destroy session |
| `GET` | `/api/auth/me` | – | Current user or `null` |
| `POST` | `/api/auth/password` | ✓ | Change password `{currentPassword,newPassword}` |
| `PATCH` | `/api/auth/profile` | ✓ | Update `{name?,email?}` |
| `DELETE` | `/api/auth/account` | ✓ | Delete account `{password?}` |
| `POST` | `/api/auth/forgot` | – | Request password reset (rate-limited) |
| `POST` | `/api/auth/reset` | – | Reset password `{token,password}` |
| `POST` | `/api/auth/verify` | – | Verify email `{token}` |
| `POST` | `/api/auth/resend-verify` | ✓ | New verification link |
| `GET` | `/api/data` | ✓ | Read account's data document |
| `PUT` | `/api/data` | ✓ | Save account's data document |
| `GET` | `/healthz` | – | Health check (+ user/session counts) |

Auth-mutating routes are rate-limited (30 / 15 min / IP). Unknown `/api/*` paths return JSON `404`; errors return a clean JSON message (validation → `400`, server → `500`).

---

## 💻 Installation (local)

Requires **Node 18+** (a `.nvmrc` pins 20).

```bash
git clone <your-repo-url> zoi && cd zoi
cp .env.example .env          # optional — defaults work out of the box
npm install                   # express · better-sqlite3 · bcryptjs · helmet · express-rate-limit · cookie-parser
npm run dev                   # → http://localhost:4173  (auto-restarts on changes)
# or: npm start
```

A SQLite file is created at `./data/zoi.db` on first run. Create an account and your data persists in the database.

---

## ☁️ Deployment (standalone — Render / Railway / any Node host)

A normal Node web service — fully self-owned, **no third-party platform like Shopify required**.

### Render
1. Push to GitHub.
2. **New → Blueprint** (uses `render.yaml`), or **New → Web Service** with:
   - **Build:** `npm install` · **Start:** `npm start` · **Health check path:** `/healthz`
3. Set env: `NODE_ENV=production`.
4. **For durable data** (free disks are ephemeral) attach a **Persistent Disk** and set `DATABASE_PATH=/var/data/zoi.db` (the `render.yaml` has a commented disk block).

### Railway
1. **Deploy from repo** — Railway auto-detects Node and runs `npm start` (uses `Procfile`).
2. Set `NODE_ENV=production`; add a **Volume** and set `DATABASE_PATH` to its mount path for persistence.

### Any VPS / container
```bash
npm install && NODE_ENV=production npm start   # behind your HTTPS reverse proxy
```

### Environment variables
| Var | Default | Notes |
| --- | ------- | ----- |
| `PORT` | `4173` | Set automatically by most hosts |
| `NODE_ENV` | `development` | `production` → secure cookies + HSTS |
| `DATABASE_PATH` | `./data/zoi.db` | Point at a persistent disk in production |
| `BACKUP_ENABLED` / `BACKUP_INTERVAL_HOURS` / `BACKUP_KEEP` / `BACKUP_DIR` | `true` / `24` / `7` / `<db>/backups` | Automatic SQLite snapshots |
| `GOOGLE_CLIENT_ID` | – | Enables real Google ID-token verification |

**HTTPS:** the server sets `trust proxy`, so it detects HTTPS behind Render/Railway proxies and issues `Secure` cookies + HSTS automatically in production.

---

## 🔵 Enabling Google Sign-In (real OAuth)

Out of the box the Google button is **hidden** unless configured — no fake button is shown. To turn on real Google sign-in:

1. **Google Cloud Console** → create/select a project.
2. **APIs & Services → OAuth consent screen** → choose **External**, fill app name/email, **Save**. (While in "Testing" you can add test users; **Publish** to allow anyone.)
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID** → application type **Web application**.
4. **Authorized JavaScript origins** → add your site origin(s), **exact match** (scheme + host + port, no path). Examples: `https://your-app.onrender.com` (prod) and `http://127.0.0.1:4174` (local). Note: Google treats `localhost` and `127.0.0.1` as **different** origins — pick one and use it consistently in the browser.
5. Copy the **Client ID** (`xx…apps.googleusercontent.com`).
6. Set it as an env var: **`GOOGLE_CLIENT_ID=…`** (locally in `.env`, in production on your host) and restart/redeploy.

That's it — **no code edits**. The server exposes it via `/api/config`, the frontend renders Google's official button, the user clicks it, and the server **verifies the ID token** before creating/logging-in the account. First-time users get an account; returning users log in; if the email already exists it's safely linked (Google has proven email ownership).

## 🔐 Security

- Passwords bcrypt-hashed; session tokens random and stored **hashed**; cookies are `httpOnly`, `SameSite=Lax`, `Secure` in production with sliding renewal.
- **Helmet** security headers incl. a tuned **CSP**; **rate limiting** on auth; **origin-checked CSRF** defense on state-changing requests; server-side **input validation**.
- Only `public/` is served — server source, `.env`, and the database are never web-accessible.
- Real **Google** sign-in is verified server-side via Google's token endpoint when `GOOGLE_CLIENT_ID` is set.

---

## 🔁 Recovery & email (what's wired vs. deferred)

Password reset and email verification are **fully implemented end-to-end** (token generation, expiry, single-use, session invalidation on reset) — **except the email transport**. No SMTP/provider is configured, so links are:
- **logged** server-side (`mail.link` events), and
- in **non-production**, returned by the API so the flow is testable in the demo.

**To finish for production:** drop an email provider (Resend, SendGrid, SES, or SMTP via Nodemailer) into `deliverLink()` in `backend/routes.js` — everything else is ready.

**Apple Sign-In** is scaffolded (button + client flow + server bridge) but not fully verified server-side, since real Apple Sign-In requires an Apple Developer Program membership, a Services ID, and a signed client-secret JWT. Documented as deferred.

---

## 🧪 Testing

The auth, account, sync, and security flows were verified end-to-end (signup, login, logout, password change, profile update, account deletion, password reset, CSRF block, rate-limit `429`, unauthorized `401`, and **data persistence after clearing browser storage**). See the audit summary in the project notes.

---

## 🗂️ Tech stack

**Backend:** Node.js, Express 5, better-sqlite3, bcryptjs, helmet, express-rate-limit, cookie-parser.
**Frontend:** vanilla HTML/CSS/JS (no framework, no build step), dependency-free SVG charts.
**Database:** SQLite. **Hosting:** any Node host (Render / Railway / Fly / VPS).

---

Built as a portfolio project: a real backend with auth, persistence, sync and security, paired with a fast dependency-free frontend.
