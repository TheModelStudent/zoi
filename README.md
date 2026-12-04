<p align="center"><img src="docs/icon.png" width="128" alt="Zoi app icon"></p>

<h1 align="center">Zoi</h1>
<p align="center"><i>A world above the clouds: habits, tasks, focus, self-care and notes.</i></p>

<p align="center"><img src="docs/screenshots/opening.jpg" alt="Zoi's opening: the ZOI wordmark over a bridge of Greek columns at dusk"></p>

I wanted my habits, tasks, focus sessions, water, sleep and the half-formed thoughts I need to park somewhere in one place, and I wanted that place to look like the loading screen of a fantasy game, so I built Zoi. Its background is a painted sky with floating Greek columns and a sea of clouds that follows the real time of day, and a short opening film plays every time you launch it.

It runs two ways from the same code:

- As a Mac app you download and double-click. Everything stays on your Mac, saved to a file you can see.
- As a website on any Node host, with accounts, Google sign-in and sync across devices.

<p align="center"><img src="docs/screenshots/dashboard-dusk.jpg" alt="The dashboard at dusk: a huge 'Good morning' greeting, a scrolling inscription and big stat numbers"></p>

## Contents

- [Download the Mac app](#download-the-mac-app)
- [Where your data lives](#where-your-data-lives)
- [What Zoi does](#what-zoi-does)
- [The living sky](#the-living-sky)
- [Run it from source](#run-it-from-source)
- [Build the Mac app yourself](#build-the-mac-app-yourself)
- [Settings files](#settings-files)
- [How sync works](#how-sync-works)
- [How it's put together](#how-its-put-together)
- [API](#api)
- [Security](#security)
- [Deploying the website](#deploying-the-website)
- [Known limitations](#known-limitations)

## Download the Mac app

Grab the latest `.dmg` from the [Releases page](https://github.com/TheModelStudent/zoi/releases/latest). It's built for Apple Silicon Macs (M1 and newer).

1. Open the `.dmg` and drag Zoi into Applications.
2. Open Zoi from Applications.

macOS will block it the first time. I haven't paid for an Apple Developer ID, so the app isn't notarized, and Gatekeeper won't open it until you approve it once:

1. Try to open Zoi. When macOS says it can't verify the developer, click **Done**.
2. Open **System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to the message about Zoi.
3. Confirm with your password or Touch ID.

If you're comfortable in Terminal, this does the same thing:

```bash
xattr -dr com.apple.quarantine /Applications/Zoi.app
```

If you download the release with `gh release download` instead of a browser, macOS never sets the quarantine flag and you can skip this step.

On first launch macOS may also ask whether Zoi can access your Documents folder. Allow it, because that's where Zoi saves your data file.

## Where your data lives

I didn't want the Mac app to depend on an account or an internet connection, so it works without either. If you click **Continue as guest**, Zoi saves everything you do in two places on your Mac:

| What | Where | Why |
| --- | --- | --- |
| Your data file | `~/Documents/Zoi/Zoi Data.json` | A plain JSON file you can see, back up, copy, or put in iCloud Drive. Zoi writes it a fraction of a second after every change. |
| The app's own copy | inside Zoi's browser storage | Lets the app start instantly. On launch Zoi uses whichever of the two copies is newer, so if the app's copy is ever lost, Zoi restores it from the file. |

If you create an account inside the Mac app, the account lives in a small database on your Mac (`~/Library/Application Support/Zoi/zoi.db`), and Zoi writes its data to a separate file: `~/Documents/Zoi/Zoi Data — you@example.com.json`.

Zoi snapshots that database when it starts and every 6 hours after that, keeping the last 10 snapshots in `~/Library/Application Support/Zoi/backups/`.

To manage all of this, open **Settings → Your data** in the app:

- **Show in Finder** opens the folder that holds your data file.
- **Change folder…** changes where Zoi saves. A folder in iCloud Drive gives you a copy that another Mac picks up the next time Zoi starts there, and if the folder already holds Zoi data, Zoi asks which copy to keep. Each Mac writes the whole file, so don't keep Zoi open on two Macs at once this way. For live sync between Macs, use a Turso database (see [Settings files](#settings-files)).
- **Export to file…** saves a dated backup wherever you choose, using the normal macOS Save dialog.
- **Import from file…** loads a backup or any Zoi data file. Zoi shows you what's in the file and asks before it replaces anything.
- **Clear all data** deletes everything, after asking you to confirm, so you can start over.

The same actions are in the menu bar under **File** (`⌘⇧E` to export, `⌘⇧I` to import), and **Help → Open Data Folder** opens the folder directly.

Exports use the same format as the data file, so Import accepts either one. An export from the website imports into the Mac app, and the other way round.

## What Zoi does

<p align="center"><img src="docs/screenshots/dashboard-night.jpg" alt="The dashboard at night with a full moon"></p>

I laid the dashboard out like a magazine spread. A huge greeting changes with the time of day, and the line above it tells you how many habits are left today. Under a scrolling inscription, big numbers show what you've done today, your best streak, your 30-day consistency and your total completions. Numbered sections follow: today's habits and tasks, the 30-day trend and the last 7 days, your water and calories, and a heatmap of everything you've done.

Habits can be simple check-offs, measurable counts ("read 20 pages", "8 glasses") or checklists with steps, and they can repeat daily, on chosen weekdays, or a set number of times a week. You can track habits you want to build or ones you want to quit. Each habit gets streaks, a longest streak, a completion rate and its own heatmap, plus a category, tags, a colour, an icon and an optional reminder.

Tasks come in two kinds. Regular tasks are done once, or repeat a set number of times and then finish. Recurring tasks come back on a schedule indefinitely and keep their own streak. Both kinds have icons, tags, important and urgent flags, subtask checklists with progress, notes and an optional time slot, and you can see them as a list or on a day-by-day calendar.

Focus is a Pomodoro-style timer with 25/5, 50/10 and 90/15 presets. It keeps running while you move around the app, and a small pill in the top bar shows the time left.

<p align="center"><img src="docs/screenshots/focus.jpg" alt="The Focus view with a large timer ring"></p>

Self-care tracks water (with a glass that fills up), food with calories and protein from a built-in list of Indian and German dishes, sleep, and exercise.

<p align="center"><img src="docs/screenshots/self-care.jpg" alt="The Self-care view with a water glass and quick-add buttons"></p>

Thought Parking is a place to drop a thought so it stops bouncing around your head, with an optional reminder to come back to it.

Notes is a Notion-style editor. Type `/` to add headings, lists, to-dos, quotes, code blocks and dividers.

To get around, press `⌘K` for a command palette that searches everything and runs actions. On smaller windows a full-screen menu replaces the links in the top bar. In the Mac app, `⌘1` to `⌘7` jump between sections and `⌘N` starts a new habit.

<p align="center"><img src="docs/screenshots/menu.jpg" alt="The full-screen menu with large numbered links"></p>

Zoi also comes in English, German and Hindi, with accent colours, sound effects, desktop notifications for reminders, and switches that turn down the motion and ambient effects if you want it calmer.

## The living sky

I wanted Zoi to feel different depending on when you open it, so the background is painted live on a canvas (`public/js/sky.js`) and follows your clock:

| Time | Scene |
| --- | --- |
| 5 to 8 am | Sunrise, with drifting petals and birds |
| 8 am to noon | Clear blue day, sun rays, glints |
| Noon to 5 pm | Rain most afternoons (wind-blown drops and splashes), sometimes clear |
| 5 to 8 pm | Sunset, with the odd snowfall |
| 8 pm to 5 am | Moonlit night, stars, shooting stars, fireflies |

Zoi picks the weather once a day from the date, so it stays the same when you reload and changes from one day to the next. When the hour changes, the sky fades into the next scene over a few seconds and the app's glows and button colours shift to match. If you'd rather keep one scene, lock it in **Settings → Appearance → Skyworld**.

I also wanted launching the app to feel like starting a game, so a short film plays each time you open Zoi. A seal drawn in hairlines appears on a black screen, catches fire, and pulls you through the clouds into the world, which settles with the ZOI wordmark over a bridge. Click once to skip ahead and again at the end to go in. You can replay it from `⌘K` or the **View** menu, or turn it off in Settings.

## Run it from source

You need Node 18 or newer. I use 20, and there's an `.nvmrc`.

```bash
git clone https://github.com/TheModelStudent/zoi.git
cd zoi
npm install
npm run dev        # http://localhost:4173, restarts when server files change
```

With no settings, Zoi uses a local SQLite file at `./data/zoi.db`. Open the page, make an account or continue as a guest, and you're in.

Other commands:

```bash
npm start          # run the server without auto-restart
npm test           # 37 checks: API end-to-end, sync merge rules, mail + backups
npm run app        # open the Mac app from source (Electron), no build step
```

To change the port, set `PORT` in a `.env` file (copy `.env.example` to start).

## Build the Mac app yourself

```bash
npm install
npm run dist:mac   # → dist/Zoi-<version>-mac-arm64.dmg (+ a .zip)
```

The build packages the same server and front end with Electron 45, signs the app ad hoc, and wraps it in a `.dmg` with the usual drag-to-Applications window. The ad-hoc signature is there because Apple Silicon won't run unsigned code at all; a full Developer ID signature needs a paid Apple account.

If you change the icon, edit `desktop/build/icon.svg` and run `npm run icon` to regenerate `icon.png` and `icon.icns`.

## Settings files

Neither version needs any settings, so everything below is optional. The website reads `.env` in the project folder (see `.env.example`). The Mac app reads `~/Library/Application Support/Zoi/zoi.env`, which Zoi creates with every line commented out. Open it from **Help → Edit Settings File**, remove the `#` from the lines you want, then quit and reopen Zoi.

| Setting | What it does |
| --- | --- |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Store accounts in a [Turso](https://turso.tech) database instead of the local file. Point the website and every copy of the Mac app at the same database, sign in with the same account, and your data syncs between all of them. |
| `SMTP_URL`, `MAIL_FROM` | Send password-reset and email-confirmation emails through any SMTP provider (Gmail app password, Resend, Postmark, Mailgun…). Without it, the Mac app and local dev show the reset link on screen instead. |
| `BACKUP_INTERVAL_HOURS`, `BACKUP_KEEP`, `BACKUP_ENABLED` | How often the local database is snapshotted (default 6 hours) and how many snapshots to keep (default 10). |
| `GOOGLE_CLIENT_ID` | Website only: turns on "Continue with Google". See [Google sign-in](#google-sign-in-website). |
| `PORT`, `HOST`, `NODE_ENV` | Website server basics. `NODE_ENV=production` turns on secure cookies and HSTS. |
| `DATABASE_PATH` | Where the local SQLite file goes when Turso isn't set. |

## How sync works

When you're signed in, your whole Zoi state is one JSON document per account on the server. I kept it that way on purpose: it's a personal app, and one document is simple and fast.

Problems start when two devices edit at the same time. If my laptop has been open all afternoon and my other Mac saved something in the meantime, a plain "save everything" from the laptop would throw away the other Mac's work without telling anyone. So saves are versioned:

1. Every document on the server has a version (`updatedAt`).
2. When the app saves, it says which version its copy was built on.
3. If the server has moved on, it refuses with `409` and sends back its newer copy.
4. The app then merges the two, item by item, and saves again.

The merge rules in `public/js/sync.js` are deliberately simple:

- If only one side changed something, keep that change.
- If both sides changed the same field, the device you're using wins.
- If one side deleted an item and the other edited it, the edit survives. I'd rather keep something you didn't want than lose something you did.

Habits, tasks, notes and thoughts merge by id, and daily logs merge by date, so adding a habit on one Mac and logging water on the other just combines.

The client also:

- retries failed saves with backoff (2s up to 60s), and right away when the connection comes back,
- checks for changes from other devices when the window regains focus, and every 45 seconds while it's open,
- waits until you leave the field you're typing in before it redraws the screen.

Edits you make offline are kept and merged the next time you sign in.

## How it's put together

There's no front-end framework and no build step: the browser loads plain scripts in order.

```
server.js              Express app: security headers, CSRF guard, /api, static files.
                       start({ port, host }) lets the Mac app run it in-process.
backend/
  db.js                libSQL/Turso access, schema, migrations, versioned writes
  auth.js              bcrypt passwords, sessions (remember-me + sliding renewal),
                       one-time reset/verify tokens, Google token verification
  routes.js            /api/auth/*, /api/data, /api/config
  mail.js              optional SMTP email (reset + verify)
  backup.js            VACUUM INTO snapshots with rotation
  validate.js, logger.js
public/                everything the browser gets (the only folder that's served)
  index.html
  css/styles.css, css/fonts.css
  fonts/               self-hosted Inter, Space Grotesk, Cinzel, Marcellus, IBM Plex Mono
  js/sky.js            the living sky
  js/intro.js          the opening film
  js/sync.js           three-way merge
  js/store.js          local storage, the Mac data file, versioned sync
  js/api.js, auth.js, app.js, palette.js, charts.js, fx.js, i18n.js, icons.js
  js/views/            dashboard, tasks, habits, focus, self-care, thoughts, notes, settings
desktop/
  main.js              Electron: runs the server on 127.0.0.1:47317, opens the
                       window, menus, data files, Save/Open dialogs
  preload.js           the small bridge the page is allowed to use
  build/               icon source, icon build script, ad-hoc signing hook
test/
  smoke.js             boots a server on a temp database and hits the whole API
  merge.js             sync merge rules
  backend.js           mail rendering and backups
docs/
  screenshots/          images used in this README
```

### Database tables

| Table | Holds |
| --- | --- |
| `users` | email, name, bcrypt hash, provider, verified flag |
| `sessions` | session token *hashes*, expiry, remember-me |
| `app_data` | one JSON document per user plus its `updated_at` version |
| `auth_tokens` | one-time reset/verify token hashes |

Deleting an account also deletes its sessions, data and tokens.

## API

| Method | Route | Signed in? | What it does |
| --- | --- | :-: | --- |
| `GET` | `/api/config` | No | Which sign-in options are on, and whether this is the Mac app |
| `POST` | `/api/auth/signup` | No | Create an account |
| `POST` | `/api/auth/login` | No | Email + password |
| `POST` | `/api/auth/oauth` | No | Google sign-in (token verified on the server) |
| `POST` | `/api/auth/logout` | No | End the session |
| `GET` | `/api/auth/me` | No | Current user, or `null` |
| `POST` | `/api/auth/password` | Yes | Change password |
| `PATCH` | `/api/auth/profile` | Yes | Change name or email |
| `DELETE` | `/api/auth/account` | Yes | Delete the account and everything in it |
| `POST` | `/api/auth/forgot` | No | Start a password reset |
| `POST` | `/api/auth/reset` | No | Finish it with the token |
| `POST` | `/api/auth/verify` | No | Confirm an email address |
| `POST` | `/api/auth/resend-verify` | Yes | Send a new confirmation link |
| `GET` | `/api/data` | Yes | Read your document and its version |
| `PUT` | `/api/data` | Yes | Save it. Send `baseUpdatedAt`; you get `409` + the newer copy if someone else saved first |
| `GET` | `/healthz` | No | Health check |

Errors come back as JSON: `400` for bad input, `401` when you're not signed in, `409` for a sync conflict, and `500` when something breaks on the server.

## Security

- Passwords are hashed with bcrypt. Session tokens and reset tokens are stored only as SHA-256 hashes.
- Sessions use httpOnly, SameSite=Lax cookies (and Secure in production). They last a day, or 30 days with "Remember me", and extend themselves while you're active.
- Every request that changes something must come from the same origin, which blocks cross-site request forgery.
- Sign-up, login and reset are rate-limited to 30 tries per 15 minutes per IP.
- Helmet sets security headers, including a Content Security Policy that only allows the app's own scripts and fonts (plus Google's sign-in on the website).
- All input is validated, and each account's document is capped at 3 MB.
- The Mac app's server only listens on `127.0.0.1`, so nothing else on your network can reach it. The page runs sandboxed and can only call a handful of named functions for files and dialogs.
- On a production server, password-reset requests never reveal whether an account exists. The Mac app and local dev show the reset link on screen, which does reveal it; that's the trade-off for not needing a mail server.

## Deploying the website

It's a normal Node app: `npm install`, then `npm start`, with a health check at `/healthz`.

It runs on Render (there's a `render.yaml`) or Railway (there's a `Procfile`). Their free plans wipe the disk on every deploy and restart, so set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` to keep accounts in Turso, which also has a free plan. Set `NODE_ENV=production` so cookies are marked Secure.

### Google sign-in (website)

1. In Google Cloud Console, create an OAuth client of type **Web application**.
2. Add your site under **Authorized JavaScript origins** exactly as it appears: scheme, host and port, with no path. Google treats `localhost` and `127.0.0.1` as different origins.
3. Set `GOOGLE_CLIENT_ID` on the server and restart.

The button only appears once that's set, and the server checks every Google token before trusting it. Google refuses to sign people in inside embedded app windows, so the Mac app doesn't offer Google sign-in and uses guest mode and email accounts instead.

## Known limitations

- The Mac app isn't signed with an Apple Developer ID, so you have to click **Open Anyway** the first time (see [Download the Mac app](#download-the-mac-app)).
- The `.dmg` only runs on Apple Silicon (M-series) Macs. An Intel build would need the Intel version of the database driver.
- There's no Google sign-in in the Mac app (see [Google sign-in](#google-sign-in-website)), and Apple sign-in isn't built.
- Password-reset emails only go out once you set `SMTP_URL`. Until then the reset link is shown on screen (Mac app and local dev) or only written to the server log (production).
- The Japanese labels in the menu use your system font, because the bundled fonts only cover Latin characters.

## License

MIT.
