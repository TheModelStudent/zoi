<p align="center"><img src="docs/icon.png" width="112" alt="Zoi app icon"></p>

<h1 align="center">Zoi</h1>
<p align="center"><i>Habits, tasks and focus, in a world above the clouds.</i></p>

<p align="center">
  <a href="https://themodelstudent.github.io/zoi/"><b>Open it in your browser</b></a> ·
  <a href="https://github.com/TheModelStudent/zoi/releases/latest"><b>Download the Mac app</b></a> ·
  <a href="#install-it-on-your-phone"><b>Put it on your phone</b></a>
</p>

<p align="center"><img src="docs/screenshots/opening.gif" width="640" alt="Zoi's opening film: a seal is drawn in thin lines on black, catches fire, the camera flies through pink clouds onto a bridge between Greek columns, and the ZOI wordmark lands over the sunset"></p>
<p align="center"><sub>The film that plays when you open Zoi. One click skips it.</sub></p>

I love Genshin Impact, and I never had to talk myself into opening it. There are daily commissions waiting every time I log in, and the world changes with the hour, so the same place looks different in the morning sun than it does in the rain at midnight. My to-do list never made me feel that way, so I built one that does.

## Why I made Zoi

The first version of Zoi, from June 2026, was an ordinary dark productivity app with habits, tasks, notes and accounts that synced between devices. It did its job, and I still had to push myself to open it every day.

So I started bringing the game into it. My habits would be my daily commissions. Opening the app would feel like loading into a world, and that world would follow my real clock, so 7 am looks like sunrise and 11 pm looks like night.

Six months and several redesigns later, this is Zoi. For a while it even had XP, levels, achievements and quests. I took those out in a later redesign and spent the time on the world instead: a sky painted over Greek columns and a sea of clouds, and a short opening film.

| What I liked in the game | What it became in Zoi |
| --- | --- |
| Daily commissions waiting when you log in | [Today's plan](#morning-todays-plan): one list of the habits and tasks worth doing today, each with the reason it's there |
| A world with its own time of day and weather | [The living sky](#the-sky-follows-your-clock): sunrise, a clear day, rain, sunset, snow or a starry night, depending on your actual time |
| The loading screen before you step into the world | [The opening film](#the-opening-film): a seal catches fire and pulls you through the clouds onto a bridge |
| Wanting to come back every day | [Streaks](#evening-habits-and-streaks) for every habit, counted carefully so a time change or a weekly goal doesn't break one by mistake |
| Looking back at how far you've come | [The weekly Review](#end-of-the-week-the-review): this week against last week, plus one thing to try |

Zoi has no account and no sign-in. Everything you enter stays on your device, and you can back it up to a file and load it on another device whenever you want.

## Contents

- [The sky follows your clock](#the-sky-follows-your-clock)
- [A day with Zoi](#a-day-with-zoi)
- [Your data stays with you](#your-data-stays-with-you)
- [Get Zoi](#get-zoi): [browser](#use-it-in-your-browser), [phone](#install-it-on-your-phone), [Mac](#download-the-mac-app)
- [For developers](#for-developers)
- [Known limitations](#known-limitations)

## The sky follows your clock

Zoi paints its background live and picks the scene from the time on your device, so the app looks different at breakfast than it does before bed.

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/sky-dawn.jpg" alt="Zoi at sunrise: an orange sky behind the columns"><br><sub><b>Sunrise</b>, 5 to 8 am<br>drifting petals and birds</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/sky-day.jpg" alt="Zoi on a clear day: a bright blue sky and the sun"><br><sub><b>Day</b>, 8 am to noon<br>sun rays and glints</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/sky-rain.jpg" alt="Zoi in the rain: a grey-blue sky with falling drops"><br><sub><b>Rain</b>, most afternoons<br>wind-blown drops and splashes</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/sky-dusk.jpg" alt="Zoi at sunset: the sun low between the columns"><br><sub><b>Sunset</b>, 5 to 8 pm</sub></td>
    <td align="center"><img src="docs/screenshots/sky-snow.jpg" alt="Zoi in the snow: a blue evening with snowflakes"><br><sub><b>Snow</b>, some evenings and nights</sub></td>
    <td align="center"><img src="docs/screenshots/sky-night.jpg" alt="Zoi at night: a full moon over dark blue clouds"><br><sub><b>Night</b>, 8 pm to 5 am<br>stars, shooting stars, fireflies</sub></td>
  </tr>
</table>

The weather comes from the date. Reloading keeps the same sky, and tomorrow afternoon might be clear where today's was rainy. When the hour changes, the sky fades into the next scene, and the glows and button colours in the app shift with it. In the shots above, the New Habit button is orange at sunrise and sunset and a shade of blue the rest of the time. If you have a favourite, you can pin it in Settings under **Skyworld**.

### The opening film

I wanted launching Zoi to feel like starting a game. A seal drawn in thin lines appears on a black screen, catches fire, and pulls you through the clouds into the world, which settles with the ZOI wordmark over a bridge. Click once to skip ahead, and again at the end to go in. You can replay it from the `⌘K` menu or the Mac app's **View** menu, or switch it off in Settings.

## A day with Zoi

### Morning: today's plan

<p align="center"><img src="docs/screenshots/plan.jpg" alt="Today's plan: a progress ring and an ordered list of tasks and habits, each with the reason it's there"></p>

The dashboard is laid out like a magazine spread. A huge greeting changes with the time of day, and the line above it tells you how many habits are left today. Under a scrolling inscription, big numbers show what you've done today, your best streak, your 30-day consistency and your total completions.

Right below that is today's plan, my version of daily commissions. It's one list of everything that wants your attention today, habits and tasks together, in the order I'd do them. Each row says why it's there:

- "Overdue since Dec 5" for a task whose date has passed
- "Urgent and important", "Urgent" or "Important", from the task's flags
- "Was due at 10:00 AM" or "At 6:30 PM" for anything with a time
- "Keeps your 12-day streak" for a habit with a streak worth protecting
- "Needed today: 2 left, 2 days to go" for a "3 times a week" habit that can't wait any longer, or "1 more this week" when it can
- "Due today" for a task dated today

Roughly, overdue tasks come first. Then come weekly habits that can't wait, urgent work and long streaks, then things due today or already late, then everything else. The reasons add up, so a task that's both urgent and late moves up. Ordinary tasks with no date come last, and only the three newest are shown, so the list doesn't fill up with someday items. What you've finished today folds away underneath.

Further down the dashboard are the 30-day trend and the last 7 days, water and calories, and a heatmap of everything you've done.

### During the day: tasks, focus and self-care

Tasks come in two kinds. Regular tasks are done once, or repeat a set number of times and then finish. Recurring tasks come back on a schedule indefinitely and keep their own streak. Both kinds have icons, tags, important and urgent flags, subtask checklists with progress, notes and an optional time slot, and you can see them as a list or on a day-by-day calendar. Overdue tasks stay in Today, marked in red, until you do them or give them a new date.

<p align="center"><img src="docs/screenshots/focus.jpg" alt="The Focus view at sunrise with a large timer ring"></p>

Focus is a Pomodoro-style timer with 25/5, 50/10 and 90/15 presets. It keeps running while you move around the app, and a small pill in the top bar shows the time left.

<p align="center"><img src="docs/screenshots/self-care.jpg" alt="The Self-care view: a water glass 60% full and the last 7 days of water"></p>

Self-care tracks water (with a glass that fills up as you drink), food with calories and protein from a built-in list of Indian and German dishes, sleep, and exercise.

### Evening: habits and streaks

Habits can be simple check-offs, measurable counts ("read 20 pages", "8 glasses") or checklists with steps. They can repeat daily, on chosen weekdays, or a set number of times a week, and you can track habits you want to build or ones you want to quit. Each habit gets a streak, a longest streak, a completion rate and its own heatmap, plus a category, tags, a colour, an icon and an optional reminder.

Streaks are what bring you back, so I wanted them to be fair. Counting them is easy to get subtly wrong, and these are the rules I settled on:

- Today doesn't break a streak until it's over. A habit you haven't done yet today still shows yesterday's streak.
- A "3 times a week" habit counts its streak in weeks, and a week counts once you reach the goal.
- Days before you created a habit don't count against it.
- Dates are handled at noon internally, so streaks survive daylight-saving changes, including places like Chile where the clocks change at midnight.

### Whenever your head is full: thoughts and notes

Thought Parking is a place to drop a thought so it stops bouncing around your head, with an optional reminder to come back to it.

Notes is a Notion-style editor. Type `/` to add headings, lists, to-dos, quotes, code blocks and dividers.

### End of the week: the Review

<p align="center"><img src="docs/screenshots/review.jpg" alt="The Review page: habits, tasks, focus and sleep for the last 7 days compared with the week before"></p>

Review looks at the last 7 days and compares them with the 7 before. At the top are your habit completion, tasks done, focus time and average sleep, each with how much it changed. Below that come four parts.

"One thing to try" is a single suggestion based on your week. If a habit dropped by 30 points or more, it suggests a smaller version or a better reminder time. If you finish clearly more habits after 7+ hours of sleep, it says so. Otherwise it might point at three or more overdue tasks, at too many habits with too little done, or at the habit that held steady all week as a good anchor for a new one.

<p align="center"><img src="docs/screenshots/review-week.jpg" alt="The Review page scrolled down: the suggestion, and the day-by-day bars"></p>

"Day by day" shows a bar for each day, the streaks at stake today, and how many tasks are overdue. "Habit by habit" puts this week next to the week before for every habit, with the change and the streak. Habits you do a few times a week show as "3× (goal 4/wk)" instead of a percentage that would make them look worse than they are. "Sleep and habits" compares, over the last 30 days, how much you got done after a good night with how much you got done after a short one. It needs at least 4 nights of each before it says anything.

The arrows next to "Last 7 days" step back through earlier weeks.

### Reminders

Habits with a reminder time, parked thoughts with a reminder, and tasks with a date and time can all remind you. A habit's reminder is skipped once you've done it today, and a weekly habit's once you've reached the week's goal.

In the Mac app, Zoi shows its own banner in the top-right corner with a sound. That works while the window is open, and also after you close it, as long as Zoi is still running in the menu bar. On the website, reminders appear inside the page while Zoi is open in a tab or as an installed app, and also as a system notification if you allow them.

### Getting around

<p align="center"><img src="docs/screenshots/menu.jpg" alt="The full-screen menu with large numbered links"></p>

Press `⌘K` (or `Ctrl K`) for a command palette that searches everything and runs actions, such as adding a habit, starting a focus session or changing the sky. On smaller screens a full-screen menu replaces the links in the top bar.

You can also change the accent colour, switch sound effects on or off, and turn down the motion and ambient effects if you want it calmer. The interface is in English, German and Hindi, but some text isn't translated yet and shows in English: about 40% of the German and half of the Hindi.

## Your data stays with you

Whatever you put into Zoi is saved on the device you're using, and nothing is sent anywhere. Backup and Upload backup are how you carry it to another device:

```mermaid
flowchart TD
    mac["Zoi on your Mac"] -->|"saves after every change"| file["Zoi Data.json<br>in Documents/Zoi"]
    web["Zoi in a browser<br>or on your phone"] -->|"saves after every change"| store["that browser's storage"]
    file -->|"Backup"| backup["Zoi Backup 2026-12-07.json"]
    store -->|"Backup"| backup
    backup -->|"Upload backup"| other["Zoi on any other device"]
```

Both buttons are in Settings under **Your data**. **Backup** saves everything to one file, `Zoi Backup <date>.json`. **Upload backup** loads a backup file, tells you what's in it (how many habits, tasks, thoughts and notes) and asks before it replaces anything.

| Where you use Zoi | Where your data is |
| --- | --- |
| Mac app | `~/Documents/Zoi/Zoi Data.json`, written a moment after every change, with the version before it kept beside it as `Zoi Data (previous).json`. The app also keeps a working copy in its own storage so it starts instantly. |
| Chrome or Edge on a computer | Browser storage, plus a file in a folder you pick with **Save to a folder…** (optional). |
| Safari, Firefox, phones | Browser storage. Use **Backup** to keep a copy somewhere safe. |

The data file and backups use the same format, so Upload backup accepts either one, and a file from the website loads into the Mac app and the other way round. Older backups are upgraded as they load.

In Chrome and Edge on a computer you can click **Save to a folder…**, pick a folder, and Zoi writes your data there as a file after every change. Other browsers don't let websites write to folders, so in Safari and Firefox (and on phones) Backup and Upload backup are how you move or protect your data.

In the Mac app, **Your data** also has **Show in Finder** and **Change folder…**. Everywhere, **Clear all data** (after a confirmation) lets you start over.

### Sharing one folder between devices

```mermaid
flowchart LR
    a["Zoi on your Mac"] <-->|"read, merge, save"| shared[("Zoi Data.json in iCloud Drive,<br>Dropbox or Google Drive")]
    b["Zoi on your other computer"] <-->|"read, merge, save"| shared
```

If the Mac app's folder (or the folder you picked in Chrome or Edge) is inside iCloud Drive, Dropbox or Google Drive, every device that uses that folder stays in step. Before each save Zoi reads the file, and if another device changed it, Zoi merges the two item by item instead of overwriting. The rules are the same ones the server uses (see [How sync works](#how-sync-works)).

A shared folder can destroy data in a few ways, and I was careful about each of them. Three rules always apply:

- A file that can't be read, or is only half there because it's still syncing down, counts as "unknown" and never as "empty", and Zoi doesn't write over it. On a Mac, iCloud keeps a placeholder until the real file arrives; Zoi asks iCloud to download it and leaves the file alone until it's there.
- A device with nothing in it never writes first, so a fresh install can't replace months of work in a shared folder.
- When both sides changed, neither side's work is thrown away.

## Get Zoi

You can use Zoi in three ways, all from the same code: in your browser, installed on your phone, or as a Mac app. If you want accounts and sync through a server, you can also [run your own](#running-your-own-server).

### Use it in your browser

Open [themodelstudent.github.io/zoi](https://themodelstudent.github.io/zoi/) and start. There's nothing to install and nothing to sign up for.

### Install it on your phone

<p align="center">
  <img src="docs/screenshots/phone-hero.jpg" width="250" alt="Zoi on a phone: the greeting and stats">
  <img src="docs/screenshots/phone-plan.jpg" width="250" alt="Zoi on a phone: today's plan">
  <img src="docs/screenshots/phone-review.jpg" width="250" alt="Zoi on a phone: the weekly review">
</p>

The website installs like an app. On an iPhone or iPad, open the site in Safari, tap **Share**, then **Add to Home Screen**. On Android, open it in Chrome, open the menu and tap **Install app**, or use the **Install on this device** button under **Install Zoi** in Zoi's Settings. On a computer, Chrome and Edge show an install icon in the address bar.

Once it's installed, Zoi opens full screen with its own icon and works with no connection at all. When you're online it loads the newest version; offline it opens the last one it saw.

Each device keeps its own copy of your data. To move it from your computer to your phone, make a Backup on one and Upload it on the other.

### Download the Mac app

Get the latest `.dmg` from the [Releases page](https://github.com/TheModelStudent/zoi/releases/latest). It's about 2.5 MB and universal, so it runs on Apple Silicon and Intel Macs with macOS 12 Monterey or newer.

1. Open the `.dmg` and drag Zoi into Applications.
2. Open Zoi from Applications.

macOS will block it the first time. I haven't paid for an Apple Developer ID, so the app isn't notarized, and Gatekeeper won't open it until you approve it once:

1. Try to open Zoi. When macOS says it can't verify the developer, click **Done**.
2. Open **System Settings**, go to **Privacy & Security**, scroll down, and click **Open Anyway** next to the message about Zoi.
3. Confirm with your password or Touch ID.

If you're comfortable in Terminal, this does the same thing:

```bash
xattr -dr com.apple.quarantine /Applications/Zoi.app
```

If you download the release with `gh release download` instead of a browser, macOS never sets the quarantine flag and you can skip this step.

The first time Zoi saves, macOS may ask whether it can access your Documents folder. Allow it, because that's where your data file goes.

The Mac app is the same interface as the website, inside a native window (Swift and WebKit, no Electron, no bundled browser). It adds what a browser can't do well:

- your data saved to a real file you can see, back up, or put in iCloud Drive
- the normal macOS Save and Open panels for backups
- a star in the menu bar, so Zoi can keep running (and keep delivering reminders) after you close the window
- a full menu bar with keyboard shortcuts

| Menu | Shortcuts |
| --- | --- |
| Zoi | Settings… `⌘,` |
| File | New Habit `⌘N`, New Task `⌘⇧N`, New Note `⌘⌥N`, Backup… `⌘⇧E`, Upload Backup… `⌘⇧I`, Show Data File in Finder |
| Go | Today `⌘1`, Tasks `⌘2`, Habits `⌘3`, Focus `⌘4`, Self-care `⌘5`, Thought Parking `⌘6`, Notes `⌘7`, Review `⌘8` |
| View | Replay Opening, Reload `⌘R`, Enter Full Screen `⌃⌘F` |

The menu bar star has **Open Zoi**, **Keep Running When Window Closes** (on by default) and **Quit Zoi**.

## For developers

### Keeping the sky easy on your battery

The sky is drawn on a canvas by `public/js/sky.js`. All that animation shouldn't cost you battery when you aren't looking at it, so the sky draws at about 24 frames a second while Zoi is in front, drops to about 8 when another window is in front, and stops when Zoi is hidden or minimised. The looping animations (the water, the scrolling inscription, the focus pill) pause too. If your system asks for reduced motion, or you turn off animations or the ambient background, the sky is drawn once and stays still.

### Run it from source

You need Node 18 or newer (I use 20; there's an `.nvmrc`).

```bash
git clone https://github.com/TheModelStudent/zoi.git
cd zoi
npm ci
npm run dev
```

That serves Zoi at http://localhost:4173 and restarts when server files change. It runs in server mode (see [Running your own server](#running-your-own-server)), so it shows a sign-in card where you can make a local account or continue as a guest.

The website itself is just the `public/` folder. To try it the way GitHub Pages serves it, with no server and no sign-in, any static file server works, for example:

```bash
python3 -m http.server 8000 --directory public
```

Then open http://localhost:8000. Zoi notices there's no Zoi server behind it and goes straight in.

Other commands:

| Command | What it does |
| --- | --- |
| `npm start` | Runs the server without auto-restart. |
| `npm test` | Runs every test (see [Tests](#tests)). |
| `npm run app` | Builds the Mac app: `dist-mac/Zoi.app`, plus `Zoi-<version>-mac.dmg` and a `.zip`. |
| `npm run icons` | Regenerates every icon (website, phone, Mac) from `design/icon.svg`. |

### Building the Mac app

`npm run app` needs only macOS and the Xcode Command Line Tools (`xcode-select --install`), not Xcode itself. It compiles `macos/Zoi.swift` for Apple Silicon and Intel, joins the two into one universal binary, copies `public/` into the app, signs it ad hoc and packages the `.dmg`. The ad-hoc signature is there because Apple Silicon won't run unsigned code at all; a Developer ID signature needs a paid Apple account.

The app loads its pages from inside its own bundle through a custom `zoi://app` address. That gives the page a stable origin, so its storage survives restarts. The address and the bundle id (`app.zoi.mac`) must never change, because a different one would start with empty storage. The data file would still bring everything back.

### Tests

```bash
npm test
```

There are 83 checks in five files, and the date logic runs four times:

| File | Checks | What it covers |
| --- | :-: | --- |
| `test/logic.js` | 34 | Streaks, schedules, weekly habits, completion rates, overdue tasks, today's plan order and the review numbers. It runs under UTC, Berlin, Los Angeles and Santiago (Chile), on a fixed clock that crosses both 2026 daylight-saving changes. |
| `test/smoke.js` | 22 | Boots the server on a throwaway database and exercises the whole API, sign-up to account deletion. |
| `test/merge.js` | 12 | The merge rules behind sync. |
| `test/filesync.js` | 12 | The shared-folder rules: unreadable files, half-synced files, empty devices, both sides changed. |
| `test/backend.js` | 3 | Email rendering and database backups. |

When I first wrote the logic tests, the old code failed 11 of the 25 I had then. One of them, a random check that compares streaks against a slow, obviously correct count, found that streaks broke in Chile because the clocks there change at midnight. Every bug those tests found is fixed.

GitHub Actions runs the tests on every push and pull request.

### How it's put together

There's no front-end framework and no build step: the browser loads plain scripts in order.

```
public/                  the website: the only folder that's served
  index.html
  manifest.webmanifest   lets phones and computers install Zoi
  sw.js                  offline cache for the installed website
  icons/                 app icons for phones and the browser tab
  css/styles.css, css/fonts.css
  fonts/                 self-hosted Inter, Space Grotesk, Cinzel, Marcellus, IBM Plex Mono
  js/store.js            your data, plus the habit and task logic (streaks, schedules)
  js/insights.js         today's plan and the weekly review (pure logic, tested in Node)
  js/disk.js             the data file: Mac app, or a folder in Chrome/Edge
  js/filesync.js         keeping that file in step with other devices
  js/sync.js             the item-by-item merge
  js/reminders.js        works out the next week of reminders
  js/sky.js              the living sky
  js/intro.js            the opening film
  js/api.js, auth.js     server mode only: accounts and sync
  js/app.js, palette.js, charts.js, fx.js, game.js, i18n.js, icons.js, foods.js
  js/views/              dashboard, tasks, habits, focus, self-care, thoughts, notes, review, settings
macos/
  Zoi.swift              the Mac app: window, menus, data file, Save/Open panels, reminders
  AppIcon.icns
design/                  icon sources (SVG)
scripts/
  build-mac.sh           npm run app
  make-icons.sh          npm run icons
server.js                optional server: security headers, /api, static files
backend/                 accounts, sessions, database, email, backups
test/                    see Tests
.github/workflows/       tests, and publishing the website
docs/                    screenshots and the icon for this README
```

The page decides how to behave from a `zoi-mode` tag in `index.html` and from what's around it. Inside the Mac app it uses the data file. On GitHub Pages the tag says `static`, so there's no sign-in and no server is contacted. Served by `server.js`, it offers accounts and sync.

### Running your own server

You don't need any of this to use Zoi. It's for people who want accounts and automatic sync between devices, and it's the one version of Zoi with a sign-in card.

It's a normal Node app: `npm ci`, then `npm start`, with a health check at `/healthz`. With no settings it keeps accounts in a local SQLite file at `./data/zoi.db`. Everything below is optional and goes in a `.env` file (copy `.env.example` to start):

| Setting | What it does |
| --- | --- |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Store accounts in a [Turso](https://turso.tech) database instead of the local file. |
| `SMTP_URL`, `MAIL_FROM` | Send password-reset and email-confirmation emails through any SMTP provider (Gmail app password, Resend, Postmark, Mailgun…). Without it, local dev shows the reset link on screen instead. |
| `BACKUP_INTERVAL_HOURS`, `BACKUP_KEEP`, `BACKUP_ENABLED` | How often the local database is snapshotted (default every 6 hours) and how many snapshots to keep (default 10). |
| `GOOGLE_CLIENT_ID` | Turns on "Continue with Google". See [Google sign-in](#google-sign-in). |
| `PORT`, `HOST`, `NODE_ENV` | Server basics. `NODE_ENV=production` turns on secure cookies and HSTS. |
| `DATABASE_PATH` | Where the local SQLite file goes when Turso isn't set. |

It runs on Render (there's a `render.yaml`) or Railway (there's a `Procfile`). Their free plans wipe the disk on every deploy and restart, so set the two Turso values to keep accounts in Turso, which also has a free plan, and set `NODE_ENV=production`.

#### How sync works

When you're signed in, your whole Zoi state is one JSON document per account on the server. I kept it that way on purpose: it's a personal app, and one document is simple and fast.

Problems start when two devices edit at the same time. If my laptop has been open all afternoon and my other computer saved something in the meantime, a plain "save everything" from the laptop would throw away the other computer's work without telling anyone. So saves are versioned:

1. Every document on the server has a version (`updatedAt`).
2. When the app saves, it says which version its copy was built on.
3. If the server has moved on, it refuses with `409` and sends back its newer copy.
4. The app merges the two, item by item, and saves again.

The merge rules in `public/js/sync.js` are deliberately simple, and the shared-folder sync uses the same ones:

- If only one side changed something, keep that change.
- If both sides changed the same field, the device you're using wins.
- If one side deleted an item and the other edited it, the edit survives. I'd rather keep something you didn't want than lose something you did.

Habits, tasks, notes and thoughts merge by id, and daily logs merge by date, so adding a habit on one device and logging water on another just combines.

The client also retries failed saves with backoff (2 seconds up to 60) and right away when the connection comes back. It checks for changes from other devices when the window regains focus and every 45 seconds while it's open, and it waits until you leave the field you're typing in before it redraws. Edits made offline are kept and merged the next time you sign in.

#### Database tables

| Table | Holds |
| --- | --- |
| `users` | email, name, bcrypt hash, provider, verified flag |
| `sessions` | session token *hashes*, expiry, remember-me |
| `app_data` | one JSON document per user plus its `updated_at` version |
| `auth_tokens` | one-time reset/verify token hashes |

Deleting an account also deletes its sessions, data and tokens.

#### API

| Method | Route | Signed in? | What it does |
| --- | --- | :-: | --- |
| `GET` | `/api/config` | No | Which sign-in options and email features are on |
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
| `PUT` | `/api/data` | Yes | Save it. Send `baseUpdatedAt`; you get `409` and the newer copy if someone else saved first |
| `GET` | `/healthz` | No | Health check (also at `/api/health`) |

Errors come back as JSON: `400` for bad input, `401` when you're not signed in, `409` for a sync conflict, and `500` when something breaks on the server.

#### Security

- Passwords are hashed with bcrypt. Session tokens and reset tokens are stored only as SHA-256 hashes.
- Sessions use httpOnly, SameSite=Lax cookies (Secure in production). They last a day, or 30 days with "Remember me", and extend themselves while you're active.
- Every request that changes something must come from the same origin, which blocks cross-site request forgery.
- Sign-up, login and reset are rate-limited to 30 tries per 15 minutes per IP.
- Helmet sets security headers, including a Content Security Policy that only allows the app's own scripts and fonts, plus Google's sign-in.
- All input is validated, and each account's document is capped at 3 MB.
- On a production server, password-reset requests never reveal whether an account exists. Local dev shows the reset link on screen, which does reveal it; that's the trade-off for not needing a mail server while developing.

The Mac app doesn't run a server at all. Its pages come from inside the app bundle, requests to `/api` are refused, and the page can only call a short list of named functions for the data file, the Save and Open panels and reminders.

#### Google sign-in

1. In Google Cloud Console, create an OAuth client of type **Web application**.
2. Add your site under **Authorized JavaScript origins** exactly as it appears: scheme, host and port, with no path. Google treats `localhost` and `127.0.0.1` as different origins.
3. Set `GOOGLE_CLIENT_ID` on the server and restart.

The button only appears once that's set, and the server checks every Google token before trusting it.

### How the website is published

`.github/workflows/site.yml` runs the tests on every push. On a push to `main` it then builds the site from `public/` with two changes and publishes it to GitHub Pages:

- the `zoi-mode` tag is set to `static`, so the site never looks for a server or shows a sign-in card
- every `?v=` on the scripts and styles is stamped with the version and the commit, so phones that installed Zoi pick up the new files instead of keeping old ones from their offline cache

## Known limitations

- The Mac app isn't signed with an Apple Developer ID, so you have to click **Open Anyway** the first time (see [Download the Mac app](#download-the-mac-app)).
- For the same reason, macOS won't let the Mac app use Notification Center, so reminders are Zoi's own banner and only arrive while Zoi is running (window open, or in the menu bar).
- On the website, reminders only fire while Zoi is open. There's no push server.
- Devices don't sync by themselves unless they share a folder (Mac app, or Chrome/Edge on a computer) or you run your own server. Phones can't share a folder, so use Backup and Upload backup.
- Browsers can clear a website's storage, for example Safari when you haven't visited a site in a while. Installing Zoi to the home screen avoids that, and a Backup now and then means you can always get your data back.
- German and Hindi are partial; untranslated text shows in English.
- The Japanese labels in the menu use your system font, because the bundled fonts only cover Latin characters.

## License

MIT. See [LICENSE](LICENSE).

Genshin Impact is a game by HoYoverse. Zoi isn't connected to it and uses none of its art: the sky, the columns and the opening film are all drawn in code.
