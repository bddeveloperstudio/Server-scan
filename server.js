// =====================================================
// SignalCraft - Company Server - PART 1 / 2
// Malik: jszakir21@gmail.com - 4 Dorja! - 8 Layer Firewall!
// =====================================================
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const app = express();
const PORT = process.env.PORT || 3000;

// --- MALIK ER INFO - 4 DORJA! ---
const OWNER_EMAIL = "jszakir21@gmail.com"; // Dorja 1 - Gmail - js + z + akir21
const ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key"; // Dorja 2 - Admin Key
const SECRET_PIN = "7777"; // Dorja 3 - Secret PIN
const MASTER_CODE = "OSTAD-7777-SIGNAL"; // Dorja 4 - Master Code
const COMPANY_NAME = "SignalCraft";

// --- LAYER 1 - Helmet ---
app.use(helmet());
// --- LAYER 2 - CORS - Shudhu Apnar Site ---
app.use(cors({
  origin: ["https://bddeveloperstudio.github.io", "http://localhost:3000", "http://localhost:5500"],
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));
// --- LAYER 5 - Boro Request Block ---
app.use(express.json({ limit: "10kb" }));
app.set("trust proxy", 1);
// --- LAYER 3 - Rate Limit ---
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: { error: "Too many requests! 15 min pore try koren! - Firewall Layer 3" } });
app.use("/api/", limiter);
// --- LAYER 4 - Login Limit ---
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: { error: "Too many login try! 15 min Block! - Firewall Layer 4" } });
app.use("/admin-login", loginLimiter);
// --- LAYER 6 - IP Block List ---
const BLOCKED_IPS = ["1.2.3.4"];
app.use((req, res, next) => {
  let ip = req.ip || req.connection.remoteAddress;
  if(BLOCKED_IPS.includes(ip)) return res.status(403).json({ error: "Your IP Blocked! - Firewall Layer 6" });
  next();
});
// --- LAYER 7 - SQL / XSS Filter ---
app.use((req, res, next) => {
  let all = JSON.stringify(req.query) + JSON.stringify(req.body || {});
  let bad = ["union select", "drop table", "<script>", "alert(", "or 1=1", "delete from", "insert into"];
  for(let b of bad){ if(all.toLowerCase().includes(b)) return res.status(403).json({ error: "Blocked! Bad Request Detected! - Firewall Layer 7" }); }
  next();
});
// --- LAYER 8 - Slow Attack Block - 10 sec er beshi lagle Block ---
app.use((req, res, next) => {
  req.setTimeout(10000, () => { res.status(408).json({ error: "Request Timeout! - Firewall Layer 8" }); });
  next();
});

// --- COMPANY DATA ---
let COMPANY_DATA = {
  websites: [
    { id: "main", name: "SignalCraft Main Website", url: "https://bddeveloperstudio.github.io/JS-SignalCraft-/", repo: "JS-SignalCraft-", type: "Main Website", category: "Security", status: "Live", visits: 0, toolsUsed: 0, createdAt: new Date().toISOString() },
    { id: "admin", name: "SignalCraft Admin Panel", url: "https://bddeveloperstudio.github.io/JS-SignalCraft-admin-/", repo: "JS-SignalCraft-admin-", type: "Admin Panel", category: "Admin", status: "Live", visits: 0, toolsUsed: 0, createdAt: new Date().toISOString() },
    { id: "server", name: "SignalCraft Company Server", url: "https://js-signalcraft-server.onrender.com", repo: "Server-scan", type: "Server", category: "Server", status: "Live", visits: 0, toolsUsed: 0, createdAt: new Date().toISOString() }
  ],
  logs: [], totalVisits: 0, totalToolsUsed: 0, totalUsers: 0, totalOrders: 0, totalRevenue: "0 Taka"
};
function addLog(event, siteId, tool, user, ip){
  let log = { event: event, siteId: siteId || "", tool: tool || "-", user: user || "Guest", ip: ip || "", time: new Date().toISOString() };
  COMPANY_DATA.logs.unshift(log);
  if(COMPANY_DATA.logs.length > 200) COMPANY_DATA.logs = COMPANY_DATA.logs.slice(0, 200);
  return log;
}

// --- HEALTH ---
app.get("/", (req, res) => {
  res.json({ status: "SignalCraft Company Server Live ✅", company: COMPANY_NAME, owner: OWNER_EMAIL, totalWebsites: COMPANY_DATA.websites.length, totalVisits: COMPANY_DATA.totalVisits, totalToolsUsed: COMPANY_DATA.totalToolsUsed, firewall: "ON - 8 Layer Firewall ✅", doors: "4 Doors - Email + Key + PIN + Master Code", time: new Date().toISOString() });
});
app.get("/health", (req, res) => { res.json({ status: "OK", server: "Live", time: new Date().toISOString() }); });

// --- 🔐 ADMIN LOGIN - 4 DORJA! ---
app.get("/admin-login", (req, res) => {
  const { email, key, pin, master } = req.query;
  if(email !== OWNER_EMAIL){ addLog("login_failed_door1", "admin", "-", "Unknown", req.ip); return res.json({ error: "Dorja 1 Bondho! Gmail vul! Shudhu jszakir21@gmail.com dhukte parbe!" }); }
  if(key !== ADMIN_KEY){ addLog("login_failed_door2", "admin", "-", email, req.ip); return res.json({ error: "Dorja 2 Bondho! Admin Key vul!" }); }
  if(pin !== SECRET_PIN){ addLog("login_failed_door3", "admin", "-", email, req.ip); return res.json({ error: "Dorja 3 Bondho! Secret PIN vul!" }); }
  if(master !== MASTER_CODE){ addLog("login_failed_door4", "admin", "-", email, req.ip); return res.json({ error: "Dorja 4 Bondho! Master Code vul!" }); }
  addLog("login_success_4_doors", "admin", "-", email, req.ip);
  res.json({ success: true, message: "Welcome Ostad! 4 ta Dorja Khule Gese! 👑", owner: OWNER_EMAIL, company: COMPANY_NAME });
});