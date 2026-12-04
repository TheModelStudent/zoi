#!/usr/bin/env node
/* ===========================================================
   Zoi — Express server
   • Serves the static SPA from /public
   • Exposes the JSON API under /api (accounts, sessions, sync)
   Run:  npm run dev   (or)   node server.js
   Embed: require('./server').start({ port, host })  ← the Mac app does this
   Env:  PORT, HOST, NODE_ENV, DATABASE_PATH, TURSO_*, GOOGLE_CLIENT_ID,
         SMTP_URL, MAIL_FROM, BACKUP_*
   =========================================================== */
const path = require('path');
// load .env for local dev (no-op if absent). The desktop app points
// ZOI_ENV_FILE at ~/Library/Application Support/Zoi/zoi.env instead.
require('dotenv').config({ path: process.env.ZOI_ENV_FILE || path.join(__dirname, '.env'), quiet: true });
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const { DB_PATH, Stats, init } = require('./backend/db');
const { attachUser } = require('./backend/auth');
const api = require('./backend/routes');
const backup = require('./backend/backup');
const log = require('./backend/logger');

const app = express();
const PORT = Number(process.env.PORT || process.argv[2] || 4173);
const isProd = process.env.NODE_ENV === 'production';
const PUBLIC_DIR = path.join(__dirname, 'public');

app.set('trust proxy', 1);            // correct req.secure / req.ip behind Render/Railway proxies
app.disable('x-powered-by');

/* ---------------- security headers (helmet + tuned CSP) ---------------- */
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'", 'https://accounts.google.com', 'https://appleid.cdn-apple.com'],
      'style-src': ["'self'", "'unsafe-inline'", 'https://accounts.google.com/gsi/style'],
      'font-src': ["'self'", 'data:'],            // fonts are self-hosted in /public/fonts
      'img-src': ["'self'", 'data:'],
      'connect-src': ["'self'", 'https://oauth2.googleapis.com', 'https://accounts.google.com', 'https://appleid.apple.com'],
      'frame-src': ['https://accounts.google.com', 'https://appleid.apple.com'],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'upgrade-insecure-requests': isProd ? [] : null
    }
  },
  crossOriginEmbedderPolicy: false,   // allow the Google/Apple SDK iframes
  // CRITICAL for OAuth popups: the default 'same-origin' makes window.opener
  // null inside Google's sign-in popup, so it can't postMessage the credential
  // back. 'same-origin-allow-popups' keeps the protection while letting popups
  // we open talk back to us.
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  // CORP must allow Google's popup to reach back into our window
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  hsts: isProd ? { maxAge: 15552000, includeSubDomains: true } : false
}));

app.use(express.json({ limit: '4mb' }));
app.use(cookieParser());

// minimal request logging for API calls
app.use('/api', (req, res, next) => {
  const t0 = Date.now();
  res.on('finish', () => {
    if (res.statusCode >= 400) log.warn('api.request', { method: req.method, path: req.path, status: res.statusCode, ms: Date.now() - t0 });
  });
  next();
});

// CSRF defense-in-depth: same-origin cookies are SameSite=Lax; additionally
// reject state-changing API calls whose Origin doesn't match the host.
app.use('/api', (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.get('origin');
    if (origin) {
      try { if (new URL(origin).host !== req.get('host')) return res.status(403).json({ error: 'Cross-origin request blocked' }); }
      catch { return res.status(403).json({ error: 'Bad origin' }); }
    }
  }
  next();
});

// health check for uptime monitors / load balancers
app.get(['/healthz', '/api/health'], async (req, res) => {
  let counts = {};
  try { counts = await Stats.counts(); } catch(e){ /* DB hiccup → still report up */ }
  res.json({ status: 'ok', app: 'zoi', uptime: process.uptime(), ...counts });
});

// API (reads the session cookie first so routes can see req.user)
app.use('/api', attachUser, api);

// unknown API route → JSON 404 (never the SPA shell)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// static SPA — source (html/js/css) revalidates so deploys aren't stale
app.use(express.static(PUBLIC_DIR, {
  index: 'index.html',
  setHeaders(res, filePath){
    const ext = path.extname(filePath).toLowerCase();
    res.set('Cache-Control',
      ['.woff', '.woff2', '.ttf', '.png', '.jpg', '.jpeg', '.webp', '.ico', '.gif'].includes(ext)
        ? 'public, max-age=86400' : 'no-cache');
  }
}));

// SPA fallback: any non-API, non-file path returns the app shell
app.get(/^\/(?!api\/).*/, (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// centralized error handler — validation errors are 400, everything else 500
app.use((err, req, res, _next) => {
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) log.error('api.error', { path: req.path, error: err.message });
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on our end' : err.message });
});

/* ---------------- boot ----------------
   start() initializes the database, begins listening and resolves with the
   bound port. It never calls process.exit — the CLI wrapper below does, the
   desktop app shows a dialog instead. */
function start({ port = PORT, host = process.env.HOST } = {}){
  return init().then(() => new Promise((resolve, reject) => {
    const server = app.listen(port, host, () => {
      const bound = server.address().port;
      log.info('server.start', { port: bound, host: host || '*', env: process.env.NODE_ENV || 'development', db: DB_PATH });
      backup.start();
      resolve({ server, port: bound });
    });
    server.on('error', reject);
  }));
}

if (require.main === module) {
  start().then(({ port }) => {
    console.log(`\n  🌱  Zoi is running!\n`);
    console.log(`      ➜  Local:   http://localhost:${port}`);
    console.log(`      ➜  API:     http://localhost:${port}/api/health`);
    console.log(`      ➜  Database: ${DB_PATH}\n`);
  }).catch((err) => {
    if (err.code === 'EADDRINUSE') console.error(`\n  ⚠  Port ${PORT} is already in use. Try: PORT=${PORT + 1} npm run dev\n`);
    else { log.error('server.boot.failed', { error: err.message }); console.error('\n  ⚠  Could not start Zoi:', err.message, '\n'); }
    process.exit(1);
  });
}

module.exports = { app, start };

// don't crash the process on an unexpected error — log it
process.on('unhandledRejection', (reason) => log.error('unhandledRejection', { reason: String(reason) }));
process.on('uncaughtException', (err) => log.error('uncaughtException', { error: err.message }));
