const { getTenantKeys } = require("../config/tenants");
const { isIpBlocked, recordEvent } = require("../modules/ai-guard/guardStore");

function tenantAuth(tenantId) {
  return (req, res, next) => {
    const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";

    if (isIpBlocked(ip)) {
      recordEvent({ tenantId, ip, path: req.originalUrl, action: "blocked_hit" });
      return res.status(403).json({ ok: false, error: "IP temporarily blocked" });
    }

    const keys = getTenantKeys();
    const expectedKey = keys[tenantId];
    const providedKey = req.header("x-client-key");

    if (!expectedKey || providedKey !== expectedKey) {
      recordEvent({ tenantId, ip, path: req.originalUrl, action: "unauthorized" });
      return res.status(401).json({ ok: false, error: "Invalid client key" });
    }

    req.tenantId = tenantId;
    next();
  };
}

module.exports = { tenantAuth };