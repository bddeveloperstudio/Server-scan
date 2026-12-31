const { readJson, writeJson } = require("../../storage/jsonStore");
const { DEFAULT_FLAGS } = require("../../config/featureFlags");

const STORE_FILE = "guard-state.json";

const store = readJson(STORE_FILE, {
  flags: { ...DEFAULT_FLAGS },
  blockedIps: {}, // ip -> expiresAt
  hitCounters: {}, // ip -> { count, windowStart }
  events: []
});

function saveStore() {
  writeJson(STORE_FILE, store);
}

function isFlagEnabled(flagName) {
  return Boolean(store.flags[flagName]);
}

function setFlag(flagName, value) {
  if (!(flagName in store.flags)) return false;
  store.flags[flagName] = Boolean(value);
  saveStore();
  return true;
}

function scoreRequest({ pathUrl, body, ip }) {
  const now = Date.now();
  const win = store.hitCounters[ip] || { count: 0, windowStart: now };
  if (now - win.windowStart > 60_000) {
    win.count = 0;
    win.windowStart = now;
  }
  win.count += 1;
  store.hitCounters[ip] = win;

  let score = 0;
  const limit = isFlagEnabled("strict_guard_mode") ? 25 : 80;
  if (win.count > limit) score += 55;

  const raw = `${pathUrl} ${JSON.stringify(body || {})}`.toLowerCase();
  if (/(union\s+select|<script|javascript:|\.\.\/|etc\/passwd)/i.test(raw)) score += 60;

  return { score, rateCount: win.count, limit };
}

function isIpBlocked(ip) {
  const exp = store.blockedIps[ip];
  if (!exp) return false;
  if (Date.now() > exp) {
    delete store.blockedIps[ip];
    saveStore();
    return false;
  }
  return true;
}

function evaluateGuard({ tenantId, ip, pathUrl, body }) {
  const { score, rateCount, limit } = scoreRequest({ pathUrl, body, ip });
  let action = "allow";

  if (score >= 70) {
    if (isFlagEnabled("auto_ip_block")) {
      store.blockedIps[ip] = Date.now() + 15 * 60 * 1000;
      action = "auto_blocked";
    } else {
      action = "flagged_dry_run";
    }
  }

  store.events.push({
    at: new Date().toISOString(),
    tenantId,
    ip,
    pathUrl,
    score,
    rateCount,
    limit,
    action
  });
  if (store.events.length > 1000) store.events.shift();
  saveStore();

  return { allowed: action !== "auto_blocked", score, action };
}

function setManualBlock(ip, ttlMinutes = 15) {
  store.blockedIps[ip] = Date.now() + Number(ttlMinutes) * 60 * 1000;
  saveStore();
}

function removeManualBlock(ip) {
  const existed = ip in store.blockedIps;
  delete store.blockedIps[ip];
  saveStore();
  return existed;
}

module.exports = {
  store,
  isFlagEnabled,
  setFlag,
  isIpBlocked,
  evaluateGuard,
  setManualBlock,
  removeManualBlock
};