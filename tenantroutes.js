const express = require("express");
const { TENANTS, getTenantKeys } = require("../../config/tenants");
const { readJson, writeJson } = require("../../storage/jsonStore");
const { isIpBlocked, evaluateGuard, isFlagEnabled } = require("../ai-guard/riskEngine");

function createTenantRouter(tenantId) {
  const router = express.Router();
  const fileName = `tenant-${tenantId}.json`;

  router.use((req, res, next) => {
    const tenant = TENANTS[tenantId];
    if (!tenant || !tenant.enabled) {
      return res.status(503).json({ ok: false, error: "Tenant disabled in Admin Panel" });
    }
    if (!isFlagEnabled("tenant_ingest")) {
      return res.status(503).json({ ok: false, error: "tenant_ingest is OFF" });
    }

    const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";
    if (isIpBlocked(ip)) return res.status(403).json({ ok: false, error: "IP blocked" });

    const expectedKey = getTenantKeys()[tenantId];
    if (!expectedKey || req.header("x-client-key") !== expectedKey) {
      return res.status(401).json({ ok: false, error: "Invalid client key" });
    }

    const guard = evaluateGuard({ tenantId, ip, pathUrl: req.originalUrl, body: req.body });
    if (!guard.allowed) return res.status(403).json({ ok: false, error: "Blocked by AI Guard" });

    req.clientIp = ip;
    next();
  });

  router.post("/ingest", (req, res) => {
    const items = readJson(fileName, []);
    items.push({ id: Date.now(), ip: req.clientIp, payload: req.body, at: new Date().toISOString() });
    if (items.length > 500) items.shift();
    writeJson(fileName, items);
    res.status(201).json({ ok: true, tenantId, total: items.length });
  });

  router.get("/items", (req, res) => {
    const items = readJson(fileName, []);
    res.json({ ok: true, tenantId, items: items.slice(-50) });
  });

  return router;
}

module.exports = { createTenantRouter };