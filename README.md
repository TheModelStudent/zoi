<p align="center"><img src="docs/icon.png" width="112" alt="Zoi app icon"></p>

<h1 align="center">Zoi</h1>
<p align="center"><i>Habits, tasks and focus, in a world above the clouds.</i></p>

<p align="center">
  <a href="https://themodelstudent.github.io/zoi/"><b>Open it in your browser</b></a> ·
  <a href="https://github.com/TheModelStudent/zoi/releases/latest"><b>Download the Mac app</b></a> ·
  <a href="#on-your-phone"><b>Put it on your phone</b></a>
</p>

I love Genshin Impact, and I never had to talk myself into opening it. There are daily commissions waiting every time I log in, and the world changes with the hour, so the same place looks different in the morning sun than it does in the rain at midnight. My to-do list never made me feel that way, so I built one that does.

Zoi is a planner for habits, tasks and focus time. Every day it ranks what's worth doing and says why, it keeps streaks that survive time zones and clock changes, and its weekly review compares your week with the one before and picks one thing to change. It runs as a website, as an app you install on your phone, and as a 2.5 MB native Mac app, all from the same code. Your data can stay in step across devices through iCloud Drive or Dropbox, with no server needed, and the merge never throws away work from either side.

<p align="center"><img src="docs/screenshots/sky-dusk.jpg" alt="The Zoi dashboard at sunset: a large greeting, today's numbers, and the sun setting between columns above the clouds"></p>

## Try it

- **[Open it in your browser](https://themodelstudent.github.io/zoi/)**
- **[Download the Mac app](https://github.com/TheModelStudent/zoi/releases/latest)** for Apple Silicon and Intel, macOS 12 or newer
- **[Install it on your phone](#on-your-phone)** from the same website

> The first time you open the Mac app, macOS asks you to approve it. Click **Done**, then go to **System Settings → Privacy & Security** and click **Open Anyway** next to Zoi. You only do this once.

## What's in it

| Feature | What it does |
| --- | --- |
| Today's plan | Puts habits and tasks in one list, ranked by how overdue, urgent or at risk each one is, with the reason on every row |
| Habits and streaks | Daily, chosen weekdays or "3 times a week", as check-offs, counts or checklists, with streaks that a clock change can't break |
| Tasks | One-off or recurring, with flags, subtasks, notes, times and a calendar view. Overdue tasks stay on Today until they're done |
| Weekly review | This week against last week for every habit, plus one suggestion worked out from your own numbers |
| Focus | A Pomodoro timer (25/5, 50/10, 90/15) that keeps running while you use the rest of the app |
| Self-care | Water, sleep, exercise, and food with calories and protein from a built-in list of Indian and German dishes |
| Notes and Thought Parking | A Notion-style editor (type `/` for blocks) and a place to park a thought with a reminder |
| Reminders | For habits, timed tasks and parked thoughts, skipped once you've already done the habit |
| Sync | A shared iCloud Drive or Dropbox file, or your own server, with a merge that keeps both sides' changes |
| The sky | A live scene for each time of day, with weather that changes from one day to the next |

## How today's plan is ranked

<p align="center"><img src="docs/screenshots/plan.jpg" alt="Today's plan: a progress ring and an ordered list of tasks and habits, each with the reason it's there"></p>

Zoi gives every open habit and task points for each reason it should be done today, adds them up and sorts by the total. The reason shows on the row, and the points stay hidden.

| Reason on the row | When it applies | Points |
| --- | --- | :-: |
| Overdue since Dec 5 | the task's date has passed | 90 |
| Needed today: 2 left, 2 days to go | a weekly habit that can't miss another day | 70 |
| Urgent and important | both flags are set | 60 |
| Urgent | the urgent flag | 45 |
| Keeps your 12-day streak | a habit on a streak of 3 or more | 40 + the streak, up to 70 |
| Due today | dated today, no time | 35 |
| Was due at 10:00 AM | its time has passed | 30 |
| Important | the important flag | 25 |
| At 6:30 PM | later today | 20 |
| 1 more this week | a weekly habit with days to spare | 10 |

Reasons stack, so an urgent task that's already late (45 + 30) beats one that's only important. Tasks with no date and no flags go last, and only the three newest are shown, so old someday items don't crowd out today. The ranking lives in `insights.js` as plain logic with no page code in it, which is what lets the tests check the order directly.

## Getting streaks right

When I first wrote tests for the habit and task logic, 11 of the 25 failed. Some of the bugs they found:

- A "3 times a week" habit was judged as if it were due every day, so a perfect week showed 43% and no streak.
- Days before a habit existed counted as misses, and so did today before you'd had a chance to do it.
- Adding a step to a checklist habit erased every past day you'd completed it.
- Overdue tasks dropped off the Today list instead of staying there.

Another test runs the streak code on random data and compares it with a slow count that's obviously correct. That one found streaks breaking in Santiago. Chile moves its clocks at midnight, so on that night midnight doesn't exist and the day boundary lands in the wrong place. Zoi now handles every date at noon, which no clock change touches.

The rules streaks follow now:

- Today doesn't break a streak until it's over.
- A "3 times a week" habit counts its streak in weeks, and a week counts once the goal is met.
- Days before you created a habit don't count against it.

The logic tests run four times, once in each of four time zones, on a fixed clock that crosses both 2026 daylight saving changes:

```text
Zoi streaks & schedules  (TZ=UTC)
  34/34 passed

Zoi streaks & schedules  (TZ=Europe/Berlin)
  34/34 passed

Zoi streaks & schedules  (TZ=America/Los_Angeles)
  34/34 passed

Zoi streaks & schedules  (TZ=America/Santiago)
  34/34 passed
```

## The weekly review

<p align="center"><img src="docs/screenshots/review.jpg" alt="The Review page: habits, tasks, focus and sleep for the last 7 days compared with the week before"></p>

The review compares the last 7 days with the 7 before, for every habit and for tasks, focus time and sleep. Habits you do a few times a week are shown as "3× (goal 4/wk)", because a percentage of all seven days would make a perfect week look like a bad one.

It also gives one suggestion, the first of these that fits your week:

| When | Suggestion |
| --- | --- |
| A habit dropped by 30 points or more | A smaller version of it, or a reminder at a time you're usually free |
| You finished clearly more habits after 7+ hours of sleep over the last 30 days | Sleep is the thing to work on this week |
| Three or more tasks are overdue | Give each one a new date, or let it go |
| Six or more habits with less than half done | Pause one or two and protect the rest |
| 85% or more done | Raise one target a little |
| One habit held steady all week | Stack a new habit right after it |
| None of these | Pick one habit and make it small enough to do on a bad day |

The sleep comparison waits until it has at least 4 good nights and 4 short ones, so a single bad night can't produce a conclusion.

## Keeping devices in step without losing work

The Mac app saves to a plain file, `~/Documents/Zoi/Zoi Data.json`. Put that folder in iCloud Drive, Dropbox or Google Drive and every Mac using it stays in step, with no server and no account. Chrome and Edge can do the same with a folder you pick.

```mermaid
flowchart LR
    a["Zoi on your Mac"] <-->|"read, merge, save"| shared[("Zoi Data.json in iCloud Drive,<br>Dropbox or Google Drive")]
    b["Zoi on your other Mac"] <-->|"read, merge, save"| shared
```

A shared file is an easy way to lose data. A fresh install has nothing in it yet, so if it saved first it would write an empty file over months of work. A file that's still downloading from iCloud is just as risky, because it looks empty or broken until it arrives, and on a Mac iCloud puts a placeholder file there in the meantime. So before every save, Zoi reads the file and decides what to do with it. Each of those cases has a test:

```text
Zoi data file
  ✓ first save on a device with data creates the file
  ✓ a fresh device never writes first (no file, no data)
  ✓ placeholders the app creates by itself (empty food day, 0 ml water) are not "data"
  ✓ a fresh device adopts an existing file instead of overwriting it
  ✓ an unreadable file is "unknown", never treated as empty
  ✓ a half-synced (truncated) file is "unknown"
  ✓ a file that is not Zoi data is "unknown"
  ✓ only this device changed → write
  ✓ only the file changed → adopt it
  ✓ both changed → merged, keeping both
  ✓ older files still load (Mac app format 1 and bare exports)
  ✓ simulation: two Macs sharing an iCloud file end up identical

12/12 passed
```

When both sides changed, Zoi does a three-way merge. It compares each side with the last version they agreed on, so it can tell who changed what:

- If only one side changed something, that change is kept.
- If both changed the same field, the device you're using wins.
- If one side deleted an item and the other edited it, the edit survives.

Habits, tasks and notes merge by their id, and daily logs merge by date, so a habit added on one Mac and water logged on another combine without a conflict. Pointing the app at a new folder that already holds data asks which copy to keep, so changing folders can't overwrite anything either.

The same merge runs on the server, for people who'd rather sync through accounts. There, every save says which version it was built on, and a save built on an old version gets sent back:

```mermaid
sequenceDiagram
    participant P as Other computer
    participant S as Server
    participant L as Laptop
    P->>S: save, built on version 5
    S-->>P: saved, now version 6
    L->>S: save, built on version 5
    S-->>L: 409 conflict, here is version 6
    Note over L: merges version 6 with its own changes
    L->>S: save, built on version 6
    S-->>L: saved, now version 7
```

The version check and the write are one SQL statement (`UPDATE … WHERE updated_at = ?`), so two saves arriving at the same moment can never both win.

## A native Mac app in one Swift file

Desktop apps built from a website usually ship Electron, a full copy of Chrome inside every app. Zoi's Mac app is a single Swift file of about 700 lines around the WebKit that macOS already has, and the download is about 2.5 MB. It adds the things a browser tab can't do: a real data file, the native Save and Open panels, a full menu bar with shortcuts, and a star in the menu bar that keeps Zoi running for reminders after the window closes.

Getting there took a few workarounds:

| Problem | How the app handles it |
| --- | --- |
| WebKit gives `file://` pages no real origin (the address a browser files a site's storage under), so their storage doesn't survive a restart | The pages are served from a custom `zoi://app` address, which gets a stable origin |
| Answering a page request after WebKit has cancelled it throws an exception that ends the app and can't be caught | The Swift side tracks every request still in flight and drops answers to cancelled ones |
| macOS only gives the system notification centre to apps signed with a paid Developer ID | Zoi draws its own banner with a sound, from timers in the menu bar app, and uses system notifications whenever macOS allows them |
| The page should only reach what it needs | Requests to `/api` are refused, and the page can only call a short list of named operations on the Swift side, like reading the data file or opening the Save panel |

The app also has a self-test mode. Given a list of steps, it runs each one in the page, saves a screenshot after it, writes every JavaScript error to a file and quits, so changes to the Swift side get checked end to end.

<details>
<summary><b>Mac menus and shortcuts</b></summary>

| Menu | Shortcuts |
| --- | --- |
| Zoi | Settings… `⌘,` |
| File | New Habit `⌘N`, New Task `⌘⇧N`, New Note `⌘⌥N`, Backup… `⌘⇧E`, Upload Backup… `⌘⇧I`, Show Data File in Finder |
| Go | Today `⌘1`, Tasks `⌘2`, Habits `⌘3`, Focus `⌘4`, Self-care `⌘5`, Thought Parking `⌘6`, Notes `⌘7`, Review `⌘8` |
| View | Replay Opening, Reload `⌘R`, Enter Full Screen `⌃⌘F` |

</details>

## The sky, and keeping it cheap

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/sky-dawn.jpg" alt="Zoi at sunrise: an orange sky behind the columns"><br><sub>Sunrise, 5 to 8 am</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/sky-day.jpg" alt="Zoi on a clear day: a bright blue sky and the sun"><br><sub>Day, 8 am to noon</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/sky-rain.jpg" alt="Zoi in the rain: a grey-blue sky with falling drops"><br><sub>Rain, most afternoons</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/sky-dusk.jpg" alt="Zoi at sunset: the sun low between the columns"><br><sub>Sunset, 5 to 8 pm</sub></td>
    <td align="center"><img src="docs/screenshots/sky-snow.jpg" alt="Zoi in the snow: a blue evening with snowflakes"><br><sub>Snow, some evenings and nights</sub></td>
    <td align="center"><img src="docs/screenshots/sky-night.jpg" alt="Zoi at night: a full moon over dark blue clouds"><br><sub>Night, 8 pm to 5 am</sub></td>
  </tr>
</table>

The whole scene is drawn in code on a canvas, with no image or video files. The weather comes from the date, so a reload keeps the same sky while tomorrow afternoon can be clear where today's was rainy. When the hour changes, the sky fades into the next scene and the colours across the app shift with it.

An animated background that runs all day next to your work has to be cheap on CPU, so:

- The sky moves by elapsed time and draws at most 24 frames a second, 8 when another window is in front, and none when Zoi is hidden.
- The canvas renders at 0.75× resolution. The sky is soft and painted, so a full Retina canvas would be four times the work with no visible difference.
- The glow effects don't use CSS filters, which are expensive to draw, and looping animations pause while the window is idle.
- With reduced motion turned on, the sky is drawn once and stays still.

Opening the app plays a short film, also drawn in code, where a seal catches fire and pulls you through the clouds onto a bridge. One click skips it.

<p align="center"><img src="docs/screenshots/opening.gif" width="560" alt="Zoi's opening film: a seal is drawn in thin lines on black, catches fire, the camera flies through pink clouds onto a bridge between Greek columns, and the ZOI wordmark lands over the sunset"></p>

## On your phone

<p align="center">
  <img src="docs/screenshots/phone-hero.jpg" width="240" alt="Zoi on a phone: the greeting and stats">
  <img src="docs/screenshots/phone-plan.jpg" width="240" alt="Zoi on a phone: today's plan">
  <img src="docs/screenshots/phone-review.jpg" width="240" alt="Zoi on a phone: the weekly review">
</p>

The website installs like a normal app. On an iPhone, open it in Safari and tap **Share → Add to Home Screen**. On Android, open it in Chrome and tap **Install app**. It opens full screen with its own icon and works offline.

Installed web apps hold on to the copy they cached, so a new release can sit unseen on a phone for days. Each release of Zoi gets its own offline cache and clears out the old one, and GitHub Actions stamps every script and stylesheet link with the commit it came from, so an installed phone picks up the new files the next time it's online.

## How it's built

```mermaid
flowchart TB
    code["public/<br>one web app in plain JavaScript"]
    code --> site["Website on GitHub Pages"]
    site --> phone["Installed on a phone<br>works offline"]
    code --> mac["Mac app<br>Swift around a WebKit window"]
    mac --> file["Zoi Data.json<br>in Documents/Zoi"]
    code --> server["Node server<br>accounts and sync"]
    server --> db[("SQLite or Turso")]
```

The web app is plain JavaScript, HTML and CSS that the browser loads as it is, with no framework, no build step and no front-end packages. The whole project is about 11,000 lines, and the only npm packages are the eight the server uses. One `zoi-mode` tag in `index.html`, together with what's around the page, decides how it behaves: inside the Mac app it saves to the data file, on GitHub Pages it works on its own, and served by `server.js` it adds accounts and sync.

The server is Node and Express 5 on SQLite or Turso. It hashes passwords with bcrypt and stores session and reset tokens only as SHA-256 hashes, so a copy of the database can't be used to log in. Sessions use httpOnly cookies, every request that changes something has to come from the same origin, sign-up and login are rate-limited, and a Content Security Policy only lets the app's own scripts and fonts load, plus Google's sign-in.

| Test file | Checks | What it covers |
| --- | :-: | --- |
| `test/logic.js` | 34 | Streaks, schedules, completion rates, overdue tasks, the order of today's plan and the review numbers, in four time zones |
| `test/smoke.js` | 22 | Starts the server on a throwaway database and goes through the whole API, from sign-up to deleting the account |
| `test/merge.js` | 12 | The merge rules |
| `test/filesync.js` | 12 | The shared file rules |
| `test/backend.js` | 3 | Email rendering and database backups |

GitHub Actions runs all 83 on every push, then publishes the website to GitHub Pages.

## Run it yourself

You need Node 18 or newer.

```bash
git clone https://github.com/TheModelStudent/zoi.git
cd zoi
npm ci
npm run dev       # http://localhost:4173, with the server
npm test          # all 83 checks
npm run app       # the Mac app, as dist-mac/Zoi.app and a .dmg
```

To run the website the way GitHub Pages serves it, any static file server works:

```bash
python3 -m http.server 8000 --directory public
```

Building the Mac app only needs macOS and the Xcode Command Line Tools (`xcode-select --install`). The script compiles `macos/Zoi.swift` for Apple Silicon and Intel, joins them into one universal app, copies `public/` in, signs it and packages the `.dmg`.

<details>
<summary><b>Project layout</b></summary>

```
public/                  the website: the only folder that's served
  index.html
  manifest.webmanifest   lets phones and computers install Zoi
  sw.js                  offline cache for the installed website
  js/store.js            your data, plus the habit and task logic (streaks, schedules)
  js/insights.js         today's plan and the weekly review (pure logic, tested in Node)
  js/disk.js             the data file: Mac app, or a folder in Chrome/Edge
  js/filesync.js         keeping that file in step with other devices
  js/sync.js             the item-by-item merge
  js/reminders.js        works out the next week of reminders
  js/sky.js              the living sky
  js/intro.js            the opening film
  js/views/              dashboard, tasks, habits, focus, self-care, thoughts, notes, review, settings
macos/Zoi.swift          the Mac app: window, menus, data file, Save/Open panels, reminders
server.js, backend/      accounts, sessions, database, email, backups
test/                    the five test files
.github/workflows/       tests, and publishing the website
```

</details>

<details>
<summary><b>Running your own server</b></summary>

It's a normal Node app: `npm ci`, then `npm start`, with a health check at `/healthz`. By default it keeps accounts in a local SQLite file at `./data/zoi.db`. Settings go in a `.env` file (copy `.env.example` to start):

| Setting | What it does |
| --- | --- |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Store accounts in [Turso](https://turso.tech) instead of the local file |
| `SMTP_URL`, `MAIL_FROM` | Send password reset and confirmation emails through any SMTP provider |
| `BACKUP_INTERVAL_HOURS`, `BACKUP_KEEP`, `BACKUP_ENABLED` | Copy the local database every 6 hours and keep 10 copies, by default |
| `GOOGLE_CLIENT_ID` | Turns on "Continue with Google" |
| `PORT`, `HOST`, `NODE_ENV` | Server basics. `NODE_ENV=production` turns on secure cookies and HSTS |
| `DATABASE_PATH` | Where the local SQLite file goes when Turso isn't set |

It deploys to Render (`render.yaml`) or Railway (`Procfile`). On those, set the Turso values so accounts live in Turso, and set `NODE_ENV=production`.

| Method | Route | What it does |
| --- | --- | --- |
| `POST` | `/api/auth/signup`, `/login`, `/oauth`, `/logout` | Accounts and Google sign-in |
| `POST` | `/api/auth/forgot`, `/reset`, `/verify`, `/resend-verify` | Password reset and email confirmation |
| `POST`, `PATCH`, `DELETE` | `/api/auth/password`, `/profile`, `/account` | Change password, name or email, or delete the account and everything in it |
| `GET` | `/api/auth/me`, `/api/config` | The current user, and which sign-in options are on |
| `GET`, `PUT` | `/api/data` | Read or save your data. A `PUT` built on an old version gets `409` and the newer copy |

</details>

## License

MIT. See [LICENSE](LICENSE).

Genshin Impact is a game by HoYoverse. Zoi isn't connected to it and uses none of its art. The sky, the columns and the opening film are all drawn in code.
