/* ===========================================================
   Zoi — input validation & sanitization
   Each validator throws an Error(message) on bad input; routes
   catch it and return a 400 with that message.
   =========================================================== */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_DATA_BYTES = 3 * 1024 * 1024; // 3 MB per-account document cap

class ValidationError extends Error {
  constructor(message){ super(message); this.status = 400; }
}

const str = (v) => (typeof v === 'string' ? v : '');
const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function email(v){
  const e = str(v).trim().toLowerCase();
  if (!e || e.length > 254 || !EMAIL_RE.test(e)) throw new ValidationError('Enter a valid email address');
  return e;
}

// strip ASCII control chars, collapse whitespace, clamp length
function name(v, fallback = ''){
  let n = str(v).replace(/[\x00-\x1F\x7F]/g, '').replace(/\s+/g, ' ').trim();
  if (!n) n = fallback;
  if (n.length > 60) n = n.slice(0, 60);
  return n;
}

function password(v){
  const p = str(v);
  if (p.length < 6)  throw new ValidationError('Password must be at least 6 characters');
  if (p.length > 200) throw new ValidationError('Password is too long');
  return p;
}

// the per-account sync document: must be a JSON object within the size cap
function appData(v){
  if (!isPlainObject(v)) throw new ValidationError('Invalid data payload');
  const bytes = Buffer.byteLength(JSON.stringify(v), 'utf8');
  if (bytes > MAX_DATA_BYTES) throw new ValidationError('Data is too large to sync');
  return v;
}

module.exports = { ValidationError, email, name, password, appData, isPlainObject, EMAIL_RE, MAX_DATA_BYTES };
