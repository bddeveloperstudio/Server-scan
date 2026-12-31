const express = require("express");
const adminRoutes = require("./modules/admin/adminRoutes");
const { createTenantRouter } = require("./modules/tenants/tenantRoutes");
const { isFlagEnabled } = require("./modules/ai-guard/riskEngine");

const app = express();
app.use(express.json({ limit: "1mb" }));

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
app.use((req, res, next) => {
  const origin = req.header("origin");
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-client-key, x-admin-token");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "js-signalcraft-server", uptimeSec: Math.floor(process.uptime()) });
});

// ভবিষ্যতের নিজস্ব AI সার্ভিস যুক্ত করার রুট (ডিফল্ট OFF)
app.post("/v1/ai/report", (req, res) => {
  if (!isFlagEnabled("ai_node_connector")) {
    return res.status(503).json({ ok: false, error: "ai_node_connector is OFF in Admin Panel" });
  }
  res.json({ ok: true, accepted: true, receivedAt: new Date().toISOString() });
});

app.use("/v1/admin", adminRoutes);
for (const tenantId of ["portal", "slimvox", "codelab", "cyberlab", "mobile_app", "ai_worker"]) {
  app.use(`/v1/${tenantId}`, createTenantRouter(tenantId));
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`JS SignalCraft server running on ${PORT}`));