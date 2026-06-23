/* ===========================================================
   Zoi — auth helpers (passwords, sessions, tokens, middleware)
   DB access is async (libSQL/Turso), so the session/token helpers
   and the attachUser middleware are async too.
   =========================================================== */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { Users, Sessions, Tokens, publicUser } = require('./db');

const COOKIE = 'zoi_session';
const DAY = 1000 * 60 * 60 * 24;
const SESSION_TTL_MS  = 1 * DAY;    // "this browser" session
const REMEMBER_TTL_MS = 30 * DAY;   // "remember me" session
const isProd = process.env.NODE_ENV === 'production';

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const randomToken = () => crypto.randomBytes(32).toString('hex');

const hashPassword   = (pw) => bcrypt.hashSync(pw, 10);
const verifyPassword = (pw, hash) => !!hash && bcrypt.compareSync(pw, hash);

/* ---------------- sessions ---------------- */
async function issueSession(userId, remember = false){
  const token = randomToken();
  const ttl = remember ? REMEMBER_TTL_MS : SESSION_TTL_MS;
  await Sessions.create(sha256(token), userId, Date.now() + ttl, remember ? 1 : 0);
  return token;
}
async function clearSession(token){ if (token) await Sessions.destroy(sha256(token)); }

function setSessionCookie(res, token, remember = false){
  const opts = { httpOnly: true, sameSite: 'lax', secure: isProd, path: '/' };
  if (remember) opts.maxAge = REMEMBER_TTL_MS;   // persistent; otherwise a session cookie
  res.cookie(COOKIE, token, opts);
}
function clearSessionCookie(res){ res.clearCookie(COOKIE, { path: '/' }); }

// resolve the session, transparently renewing it when past half its life
async function resolveSession(token, res){
  if (!token) return null;
  const hash = sha256(token);
  const row = await Sessions.get(hash);
  if (!row) return null;
  const now = Date.now();
  if (row.expires_at < now){ await Sessions.destroy(hash); return null; }

  const ttl = row.remember ? REMEMBER_TTL_MS : SESSION_TTL_MS;
  if (res && (row.expires_at - now) < ttl / 2){
    await Sessions.touch(hash, now + ttl);        // sliding expiration
    setSessionCookie(res, token, !!row.remember); // refresh cookie too
  }
  return publicUser(await Users.byId(row.user_id));
}

// populate req.user (or null) from the session cookie (+ renew if needed)
async function attachUser(req, res, next){
  try {
    req.sessionToken = req.cookies ? req.cookies[COOKIE] : null;
    req.user = await resolveSession(req.sessionToken, res);
    next();
  } catch (e){ next(e); }
}
function requireAuth(req, res, next){
  if (!req.user) return res.status(401).json({ error: 'Not signed in' });
  next();
}

/* ---------------- one-time tokens (password reset / email verify) ---------------- */
async function createToken(userId, kind, ttlMs){
  const token = randomToken();
  await Tokens.create(sha256(token), userId, kind, Date.now() + ttlMs);
  return token;
}
// returns the user id if the token is valid+unused+unexpired, else null (and marks used)
async function consumeToken(token, kind){
  if (!token) return null;
  const hash = sha256(token);
  const row = await Tokens.get(hash);
  if (!row || row.used || row.kind !== kind || row.expires_at < Date.now()) return null;
  await Tokens.consume(hash);
  return row.user_id;
}

/* ---------------- Google OAuth verification (real, when configured) ---------------- */
// Verifies a Google ID token server-side via Google's tokeninfo endpoint.
async function verifyGoogleIdToken(credential){
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new Error('Google sign-in is not configured on the server');
  const res = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
  if (!res.ok) throw new Error('Invalid Google token');
  const p = await res.json();
  if (p.aud !== clientId) throw new Error('Google token audience mismatch');
  if (String(p.email_verified) !== 'true') throw new Error('Google email is not verified');
  return { email: String(p.email || '').toLowerCase(), name: p.name || '' };
}

module.exports = {
  COOKIE, SESSION_TTL_MS, REMEMBER_TTL_MS,
  hashPassword, verifyPassword,
  issueSession, clearSession, setSessionCookie, clearSessionCookie,
  attachUser, requireAuth, createToken, consumeToken, verifyGoogleIdToken
};
