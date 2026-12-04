/* ===========================================================
   Zoi — API routes (/api/*)
   Email/password auth (primary), Google/Apple bridge, account
   management, password reset + email verification architecture,
   and a per-account JSON document for cross-device sync.
   DB access is async (libSQL/Turso) — handlers await it.
   =========================================================== */
const express = require('express');
const rateLimit = require('express-rate-limit');
const { db, Users, AppData, Sessions, publicUser } = require('./db');
const V = require('./validate');
const log = require('./logger');
const mailer = require('./mail');
const {
  hashPassword, verifyPassword, issueSession, clearSession,
  setSessionCookie, clearSessionCookie, requireAuth,
  createToken, consumeToken, verifyGoogleIdToken
} = require('./auth');

const router = express.Router();
const isProd = process.env.NODE_ENV === 'production';
const RESET_TTL  = 60 * 60 * 1000;          // 1 hour
const VERIFY_TTL = 24 * 60 * 60 * 1000;     // 24 hours

// async handler wrapper → forwards thrown/rejected errors to the error middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const ip = (req) => req.ip;
const baseUrl = (req) => `${req.protocol}://${req.get('host')}`;
const remember = (req) => req.body.remember === true || req.body.remember === 'true';

async function startSession(res, userId, rememberMe){ setSessionCookie(res, await issueSession(userId, rememberMe), rememberMe); }

// Deliver a recovery/verification link. With SMTP configured it is emailed and
// never echoed back. Without it (or if sending fails) the link is logged and,
// outside production, returned so the app can show it on screen — that's how
// the self-contained Mac app does password resets with no mail server.
async function deliverLink(kind, user, url){
  if (mailer.enabled()) {
    try { if (await mailer.send(kind, user, url)) return undefined; }
    catch (e){ log.error('mail.failed', { kind, to: user.email, error: e.message }); }
  }
  log.info('mail.link', { kind, to: user.email, url });
  return isProd ? undefined : url;
}

/* ---------------- rate limiting (login/signup/etc.) ---------------- */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,                       // 30 auth attempts / 15 min / IP
  standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again in a few minutes.' }
});
router.use(['/auth/login', '/auth/signup', '/auth/oauth', '/auth/forgot', '/auth/reset'], authLimiter);

/* ---------------- public client config ----------------
   Lets the frontend discover which providers are enabled without
   hardcoding anything. The Google client id is public by design. */
router.get('/config', (req, res) => {
  res.json({
    // Google refuses sign-in inside embedded app windows, so the Mac app
    // offers email accounts only; the website keeps Google sign-in.
    googleClientId: process.env.ZOI_DESKTOP === '1' ? null : (process.env.GOOGLE_CLIENT_ID || null),
    appleEnabled: !!process.env.APPLE_CLIENT_ID,
    desktop: process.env.ZOI_DESKTOP === '1',
    mail: mailer.enabled()
  });
});

/* ---------------- signup / login ---------------- */
router.post('/auth/signup', wrap(async (req, res) => {
  const email = V.email(req.body.email);
  const name  = V.name(req.body.name, email.split('@')[0]);
  const password = V.password(req.body.password);
  if (await Users.byEmail(email)) return res.status(409).json({ error: 'An account with this email already exists' });

  const user = await Users.create({ email, name, password_hash: hashPassword(password), provider: 'email' });
  if (req.body.data !== undefined) { try { await AppData.put(user.id, V.appData(req.body.data)); } catch(e){ /* ignore bad seed */ } }
  await startSession(res, user.id, remember(req));
  log.info('auth.signup', { userId: user.id, ip: ip(req) });

  // fire-and-document email verification (no transport wired)
  const link = await deliverLink('verify', user, `${baseUrl(req)}/?verify=${await createToken(user.id, 'verify', VERIFY_TTL)}`);
  res.status(201).json({ user: publicUser(user), verifyUrl: link });
}));

router.post('/auth/login', wrap(async (req, res) => {
  const email = V.email(req.body.email);
  const password = String(req.body.password || '');
  const user = await Users.byEmail(email);
  if (!user || user.provider !== 'email' || !verifyPassword(password, user.password_hash)) {
    log.warn('auth.login.fail', { email, ip: ip(req) });
    return res.status(401).json({ error: 'Incorrect email or password' });
  }
  await startSession(res, user.id, remember(req));
  log.info('auth.login', { userId: user.id, ip: ip(req) });
  res.json({ user: publicUser(user) });
}));

/* ---------------- Google Sign-In ----------------
   The Google ID token is verified server-side (signature + audience + email
   verified) before we trust it. First-time users get an account; returning
   users are logged in. If the email already exists (e.g. an email/password
   account), we link to it — safe because Google has proven email ownership. */
router.post('/auth/oauth', wrap(async (req, res) => {
  log.info('auth.oauth.received', { provider: req.body.provider || 'google', hasCredential: !!req.body.credential, credentialLen: (req.body.credential || '').length, ip: ip(req) });
  if (req.body.provider === 'apple') return res.status(501).json({ error: 'Apple sign-in is not enabled' });
  if (!req.body.credential) { log.warn('auth.oauth.no_credential', { ip: ip(req) }); return res.status(400).json({ error: 'Missing Google credential' }); }

  let g;
  try {
    g = await verifyGoogleIdToken(req.body.credential);
    log.info('auth.oauth.verified', { email: g.email });
  } catch (e){
    log.warn('auth.oauth.verify_fail', { error: e.message, ip: ip(req) });
    return res.status(401).json({ error: 'Google verification failed' });
  }

  const email = V.email(g.email);
  const name  = V.name(g.name, email.split('@')[0]);

  let user = await Users.byEmail(email);
  if (!user) {
    user = await Users.create({ email, name, provider: 'google', email_verified: 1 });
    log.info('auth.oauth.user_created', { userId: user.id, email });
  } else {
    if (!user.email_verified) await Users.setVerified(user.id);   // link safely — Google verified ownership
    log.info('auth.oauth.user_linked', { userId: user.id, existingProvider: user.provider, email });
  }
  // seed a brand-new account with any guest data the client carried over
  if (req.body.data !== undefined && !(await AppData.get(user.id))) { try { await AppData.put(user.id, V.appData(req.body.data)); } catch(e){} }
  await startSession(res, user.id, remember(req));
  log.info('auth.oauth.session_created', { userId: user.id, secureCookie: process.env.NODE_ENV === 'production' });
  res.json({ user: publicUser(await Users.byId(user.id)) });
}));

router.post('/auth/logout', wrap(async (req, res) => {
  if (req.user) log.info('auth.logout', { userId: req.user.id });
  await clearSession(req.sessionToken);
  clearSessionCookie(res);
  res.json({ ok: true });
}));

router.get('/auth/me', (req, res) => res.json({ user: req.user || null }));

/* ---------------- account management ---------------- */
router.post('/auth/password', requireAuth, wrap(async (req, res) => {
  const full = await Users.byId(req.user.id);
  if (full.provider === 'email' && !verifyPassword(String(req.body.currentPassword || ''), full.password_hash))
    return res.status(401).json({ error: 'Current password is incorrect' });
  const next = V.password(req.body.newPassword);
  await Users.setPassword(full.id, hashPassword(next));
  log.info('auth.password.change', { userId: full.id });
  res.json({ ok: true });
}));

router.patch('/auth/profile', requireAuth, wrap(async (req, res) => {
  const patch = {};
  if (req.body.name !== undefined) patch.name = V.name(req.body.name, req.user.name);
  if (req.body.email !== undefined) {
    const email = V.email(req.body.email);
    const existing = await Users.byEmail(email);
    if (existing && existing.id !== req.user.id) return res.status(409).json({ error: 'That email is already in use' });
    if (email !== req.user.email) patch.email = email;
  }
  if (!Object.keys(patch).length) return res.status(400).json({ error: 'Nothing to update' });
  await Users.updateProfile(req.user.id, patch);
  if (patch.email) await db.execute({ sql: 'UPDATE users SET email_verified = 0 WHERE id = ?', args: [req.user.id] }); // new email is unverified
  log.info('auth.profile.update', { userId: req.user.id, fields: Object.keys(patch) });
  res.json({ user: publicUser(await Users.byId(req.user.id)) });
}));

router.delete('/auth/account', requireAuth, wrap(async (req, res) => {
  const full = await Users.byId(req.user.id);
  if (full.provider === 'email' && !verifyPassword(String(req.body.password || ''), full.password_hash))
    return res.status(401).json({ error: 'Password is required to delete your account' });
  await Users.remove(full.id);                       // cascades to sessions/app_data/tokens
  clearSessionCookie(res);
  log.info('auth.account.delete', { userId: full.id });
  res.json({ ok: true });
}));

/* ---------------- password reset (architecture) ----------------
   No email transport is wired: the link is logged and (in dev) returned.
   Plug an email provider into deliverLink() to send it for real. */
router.post('/auth/forgot', wrap(async (req, res) => {
  const email = V.email(req.body.email);
  const user = await Users.byEmail(email);
  let resetUrl;
  if (user && user.provider === 'email') {
    resetUrl = await deliverLink('reset', user, `${baseUrl(req)}/?reset=${await createToken(user.id, 'reset', RESET_TTL)}`);
    log.info('auth.reset.request', { userId: user.id, ip: ip(req) });
  }
  // generic response — never reveal whether an account exists
  res.json({ ok: true, message: 'If an account exists for that email, a reset link has been generated.', resetUrl });
}));

router.post('/auth/reset', wrap(async (req, res) => {
  const password = V.password(req.body.password);
  const userId = await consumeToken(String(req.body.token || ''), 'reset');
  if (!userId) return res.status(400).json({ error: 'This reset link is invalid or has expired' });
  await Users.setPassword(userId, hashPassword(password));
  await Sessions.destroyAllForUser(userId);          // force re-login everywhere
  log.info('auth.reset.done', { userId });
  res.json({ ok: true });
}));

/* ---------------- email verification (architecture) ---------------- */
router.post('/auth/verify', wrap(async (req, res) => {
  const userId = await consumeToken(String(req.body.token || ''), 'verify');
  if (!userId) return res.status(400).json({ error: 'This verification link is invalid or has expired' });
  await Users.setVerified(userId);
  log.info('auth.verify.done', { userId });
  res.json({ ok: true });
}));

router.post('/auth/resend-verify', requireAuth, wrap(async (req, res) => {
  if (req.user.emailVerified) return res.json({ ok: true, alreadyVerified: true });
  const link = await deliverLink('verify', req.user, `${baseUrl(req)}/?verify=${await createToken(req.user.id, 'verify', VERIFY_TTL)}`);
  res.json({ ok: true, verifyUrl: link });
}));

/* ---------------- per-account data document ---------------- */
router.get('/data', requireAuth, wrap(async (req, res) => {
  const row = await AppData.get(req.user.id);
  res.json({ data: row ? row.data : null, updatedAt: row ? row.updatedAt : null });
}));

// Versioned write. Clients send baseUpdatedAt (the version they last synced);
// if another device wrote in between, we answer 409 with the current server
// document so the client can merge and retry. Omitting baseUpdatedAt keeps the
// old last-write-wins behavior for older clients.
router.put('/data', requireAuth, wrap(async (req, res) => {
  const data = V.appData(req.body.data);
  if (!('baseUpdatedAt' in req.body)) {
    return res.json({ ok: true, updatedAt: await AppData.put(req.user.id, data) });
  }
  const base = req.body.baseUpdatedAt == null ? null : Number(req.body.baseUpdatedAt);
  if (base !== null && !Number.isFinite(base)) return res.status(400).json({ error: 'Invalid baseUpdatedAt' });
  const updatedAt = await AppData.putIfVersion(req.user.id, data, base);
  if (updatedAt === null) {
    const cur = await AppData.get(req.user.id);
    log.info('sync.conflict', { userId: req.user.id, base, server: cur && cur.updatedAt });
    return res.status(409).json({ error: 'conflict', data: cur ? cur.data : null, updatedAt: cur ? cur.updatedAt : null });
  }
  res.json({ ok: true, updatedAt });
}));

module.exports = router;
