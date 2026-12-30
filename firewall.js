const cors = require('cors');
const rateLimit = require('express-rate-limit');

const ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

const BAD_UA = /(sqlmap|nikto|nmap|masscan|acunetix|nessus|dirbuster|gobuster|curl|python-requests|go-http-client)/i;
const BAD_RX = /(\.\.\/|%2e%2e|<script|javascript:|data:text\/html|union\s+select|or\s+1=1|drop\s+table|exec\(|xp_cmdshell|\$where|\$ne|169\.254\.169\.254|localhost|127\.0\.0\.1)/i;
const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']);
const seenNonces = new Map();

const corsStrict = cors({
  origin(origin, cb) {
    if (origin && ORIGINS.includes(origin)) return cb(null, true);
    return cb(new Error('LOCKED_ORIGIN'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Nonce'],
  credentials: false
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many login attempts' }
});

function checkDepth(obj, depth = 0) {
  if (depth > 5) return true;
  if (!obj || typeof obj !== 'object') return false;
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return true;
    if (checkDepth(v, depth + 1)) return true;
  }
  return false;
}

function scanValue(v) {
  if (typeof v === 'string') return BAD_RX.test(v);
  if (Array.isArray(v)) return v.some(scanValue);
  if (v && typeof v === 'object') return Object.values(v).some(scanValue);
  return false;
}

function cleanNonces() {
  const now = Date.now();
  for (const [k, exp] of seenNonces.entries()) {
    if (exp < now) seenNonces.delete(k);
  }
}

function fortressFirewall(req, res, next) {
  // 1. Method Lock
  if (!ALLOWED_METHODS.has(req.method)) {
    return res.status(405).json({ ok: false, error: 'Method blocked' });
  }

  // 2. Bot / Scanner UA Lock
  const ua = req.headers['user-agent'] || '';
  if (!ua || BAD_UA.test(ua)) {
    return res.status(403).json({ ok: false, error: 'Blocked by firewall' });
  }

  // 3. URL & Query Attack Lock
  const rawUrl = decodeURIComponent(req.originalUrl || '');
  if (BAD_RX.test(rawUrl)) {
    return res.status(403).json({ ok: false, error: 'Malicious path blocked' });
  }

  // 4. Strict JSON Content-Type on Write
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const ct = req.headers['content-type'] || '';
    if (!ct.includes('application/json')) {
      return res.status(415).json({ ok: false, error: 'JSON required' });
    }
  }

  // 5. Replay / Nonce Lock (for write requests)
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    cleanNonces();
    const nonce = String(req.headers['x-request-nonce'] || '').trim();
    if (!nonce || nonce.length < 12 || nonce.length > 128) {
      return res.status(400).json({ ok: false, error: 'Missing request nonce' });
    }
    if (seenNonces.has(nonce)) {
      return res.status(409).json({ ok: false, error: 'Replay attack blocked' });
    }
    seenNonces.set(nonce, Date.now() + 2 * 60 * 1000);
  }

  // 6. Depth & Prototype Pollution Lock
  if (checkDepth(req.body) || checkDepth(req.query)) {
    return res.status(400).json({ ok: false, error: 'Payload structure blocked' });
  }

  // 7. Payload Injection / SSRF Scan
  if (scanValue(req.query) || scanValue(req.params) || scanValue(req.body)) {
    return res.status(403).json({ ok: false, error: 'Payload blocked' });
  }

  next();
}

module.exports = { corsStrict, loginLimiter, fortressFirewall };