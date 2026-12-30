const admin = require('firebase-admin');

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'jszakir21@gmail.com').toLowerCase();
const MAX_FAILS = 3;
const LOCK_MS = 30 * 60 * 1000;
const failMap = new Map();

if (!admin.apps.length && process.env.FIREBASE_SERVICE_ACCOUNT) {
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
  });
}

function clientKey(req) {
  const ip = (req.headers['x-forwarded-for'] || req.ip || 'unknown').split(',')[0].trim();
  return ip;
}

function isLocked(key) {
  const rec = failMap.get(key);
  if (!rec || !rec.lockUntil) return false;
  if (Date.now() > rec.lockUntil) {
    failMap.delete(key);
    return false;
  }
  return true;
}

function recordFail(key) {
  const rec = failMap.get(key) || { count: 0, lockUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_FAILS) {
    rec.lockUntil = Date.now() + LOCK_MS;
  }
  failMap.set(key, rec);
}

function clearFail(key) {
  failMap.delete(key);
}

async function verifyAdminGate(req, res, next) {
  const key = clientKey(req);
  if (isLocked(key)) {
    return res.status(429).json({ ok: false, error: 'Login door locked for 30 minutes' });
  }

  try {
    const auth = req.headers.authorization || '';
    if (!auth.startsWith('Bearer ')) {
      recordFail(key);
      return res.status(401).json({ ok: false, error: 'Unauthorized: Login required' });
    }

    const token = auth.slice(7).trim();
    if (!token || token.length > 4096) {
      recordFail(key);
      return res.status(401).json({ ok: false, error: 'Invalid token format' });
    }

    if (!admin.apps.length) {
      return res.status(503).json({ ok: false, error: 'Auth gate offline' });
    }

    const decoded = await admin.auth().verifyIdToken(token, true);
    const email = (decoded.email || '').toLowerCase();

    if (email !== ADMIN_EMAIL || decoded.email_verified === false) {
      recordFail(key);
      return res.status(403).json({ ok: false, error: 'Forbidden: Owner login only' });
    }

    clearFail(key);
    req.admin = { uid: decoded.uid, email };
    next();
  } catch {
    recordFail(key);
    return res.status(401).json({ ok: false, error: 'Login verification failed' });
  }
}

module.exports = { verifyAdminGate };