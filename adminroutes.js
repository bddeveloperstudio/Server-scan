const express = require("express");
const { TENANTS } = require("../../config/tenants");
const { store, setFlag, setManualBlock, removeManualBlock, isFlagEnabled } = require("../ai-guard/riskEngine");

const router = express.Router();

router.use((req, res, next) => {
  const token = req.header("x-admin-token");
  if (!process.env.SERVER_ADMIN_TOKEN || token !== process.env.SERVER_ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: "Admin auth failed" });
  }
  next();
});

router.get("/overview", (req, res) => {
  res.json({
    ok: true,
    company: "JS SignalCraft",
    owner: "Zakir",
    contactEmail: "mdzakir2007zakir@gmail.com",
    adminLoginHint: "jszakir21@gmail.com",
    tenants: TENANTS,
    flags: store.flags,
    blockedIps: store.blockedIps,
    recentEvents: store.events.slice(-100)
  });
});

// অ্যাডমিন প্যানেল থেকে যেকোনো ফিচার ON/OFF করার রুট
router.post("/flags/toggle", (req, res) => {
  const { flag, enabled } = req.body || {};
  if (!setFlag(flag, enabled)) {
    return res.status(404).json({ ok: false, error: "Unknown feature flag" });
  }
  res.json({ ok: true, flag, enabled: Boolean(enabled) });
});

// ভবিষ্যতের নতুন বিভাগ চালু/বন্ধ করার রুট
router.post("/tenants/toggle", (req, res) => {
  const { tenantId, enabled } = req.body || {};
  if (!TENANTS[tenantId]) return res.status(404).json({ ok: false, error: "Unknown tenant" });
  TENANTS[tenantId].enabled = Boolean(enabled);
  res.json({ ok: true, tenantId, enabled: TENANTS[tenantId].enabled });
});

router.post("/block", (req, res) => {
  const { ip, ttlMinutes = 15 } = req.body || {};
  if (!ip) return res.status(400).json({ ok: false, error: "ip required" });
  setManualBlock(ip, ttlMinutes);
  res.json({ ok: true, ip, ttlMinutes });
});

router.post("/unblock", (req, res) => {
  const { ip } = req.body || {};
  res.json({ ok: true, removed: removeManualBlock(ip) });
});

router.get("/export/audit", (req, res) => {
  if (!isFlagEnabled("audit_export")) {
    return res.status(403).json({ ok: false, error: "audit_export is OFF in Admin Panel" });
  }
  res.json({ ok: true, exportedAt: new Date().toISOString(), events: store.events });
});

module.exports = router;