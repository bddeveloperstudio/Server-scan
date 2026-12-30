// ============================================================================
// SignalCraft COMPANY CENTRAL HUB SERVER - PRODUCTION v2.0 - NOT DEMO!
// ============================================================================
// Malik: Zakir Hussain
// Gmail: jsakir21@gmail.com - Shudhu Eni Dhukte Parbe!
// Dorja: 1 ta - /admin-login
// Janala: 0 ta - Sob Bondho!
// Kaj:
//  - Sob Website er Maa Server
//  - Sob Tools er Server
//  - Vobissote Joto Website Banaben, Sob Ekhane Jog Hobe
//  - Sob Website er Sob Tottho Ekhane Asbe
//  - Company Dashboard - Sob Kichu Ek Jaygay
// ============================================================================

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const fs = require("fs");
const path = require("path");

// Middleware - Paharadar
const door = require("./middleware/door");
const rateLimit = require("./middleware/rateLimit");
const logger = require("./middleware/logger");
const cacheMiddleware = require("./middleware/cache");

// Routes - Sob Rasta
const toolsRoute = require("./routes/tools");
const adminRoute = require("./routes/admin");
const hubRoute = require("./routes/hub");
const usersRoute = require("./routes/users");
const adsRoute = require("./routes/ads");
const websitesRoute = require("./routes/websites");

// Config
const { OWNER_EMAIL, COMPANY } = require("./config/owner");
const { websites } = require("./config/websites");

const app = express();
const PORT = process.env.PORT || 3000;
const START_TIME = Date.now();
const VERSION = "2.0.0 - Production - Central Hub";

// ============================================================================
// 1. SECURITY - SOB JANALA BONDHO - HELMET
// ============================================================================
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https:"],
      fontSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: "no-referrer" },
  hidePoweredBy: true
}));

// ============================================================================
// 2. CORS - KE KE DHUKTE PARBE?
// ============================================================================
// Ekhon sob site ke dhukte dicchi karon vobissote onek site asbe!
// Kintu Admin e shudhu Malik dhukte parbe - Door diye!
const ALLOWED_ORIGINS = [
  "https://bddeveloperstudio.github.io",
  "https://js-signalcraft-admin.onrender.com",
  "https://signalcraft.com",
  "https://www.signalcraft.com",
  "http://localhost:3000",
  "http://localhost:5500",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5500"
];

app.use(cors({
  origin: function(origin, callback){
    if(!origin) return callback(null, true);
    if(ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    // Vobissoter notun site er jonno - github.io er sob subdomain ke allow
    if(origin && origin.includes("github.io")) return callback(null, true);
    if(origin && origin.includes("onrender.com")) return callback(null, true);
    if(origin && origin.includes("netlify.app")) return callback(null, true);
    if(origin && origin.includes("vercel.app")) return callback(null, true);
    return callback(new Error("CORS Blocked - Apni Company er site theke asen nai!"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-admin-key", "x-owner-email", "x-site-id"],
  credentials: true
}));

app.use(express.json({ limit: "200kb" }));
app.use(express.urlencoded({ extended: true, limit: "200kb" }));

// ============================================================================
// 3. MIDDLEWARE - LOG + RATE LIMIT
// ============================================================================
app.use(logger);
app.use(rateLimit);

// ============================================================================
// 4. HOME - COMPANY SERVER BECHE ACHE KINA?
// ============================================================================
app.get("/", (req,res)=>{
  let uptimeSec = Math.floor((Date.now() - START_TIME)/1000);
  let uptimeMin = Math.floor(uptimeSec/60);
  res.json({
    company: COMPANY,
    owner: OWNER_EMAIL,
    ownerName: "Zakir Hussain",
    message: "🔥 SignalCraft COMPANY CENTRAL HUB Cholche! PRODUCTION!",
    version: VERSION,
    type: "Central Hub - Sob Website er Maa Server!",
    description: "Eita shudhu 15 Tools er server na! Eita Company er Central Hub! Sob website, sob tools, vobissoter sob kichu ekhane!",
    uptime: uptimeSec + " seconds (" + uptimeMin + " min)",
    totalWebsites: websites.length,
    websites: websites.map(w=>({ id:w.id, name:w.name, url:w.url, status:w.status })),
    tools: 15,
    future: "Vobissote joto website banaben, sob ekhane jog hobe! Alada server lagbe na!",
    admin: "Locked 🔒 - 1 Dorja Only - jsakir21@gmail.com",
    windows: 0,
    doors: 1,
    status: "Powerful ✅ - Production - NOT Demo",
    endpoints: {
      home: "GET /",
      health: "GET /health",
      tools: "GET /api/check?tool=SSL Checker&url=example.com",
      hub_websites: "GET /api/hub/websites",
      hub_dashboard: "GET /api/hub/dashboard - Shudhu Malik",
      hub_track: "POST /api/hub/track - Sob site theke data asbe",
      hub_add_website: "POST /api/hub/websites/add - Shudhu Malik",
      admin_login: "GET /admin-login?email=jsakir21@gmail.com&key=YOUR_KEY",
      websites: "GET /api/websites"
    }
  });
});

app.get("/health", (req,res)=>{
  res.json({
    status: "OK ✅",
    company: COMPANY,
    uptime: process.uptime(),
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + " MB",
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + " MB"
    },
    websites: websites.length,
    time: new Date().toISOString(),
    server: "SignalCraft Central Hub - Production"
  });
});

// ============================================================================
// 5. ROUTES - SOB RASTA
// ============================================================================
// Tools - 15 ta tools - Eita Company er ekta part matro!
app.use("/api/check", toolsRoute);

// Central Hub - Sob website er jonno - EITAI ASOL!
app.use("/api/hub", hubRoute);

// Admin - Shudhu Malik - Door diye!
app.use("/admin-login", door, adminRoute);
app.use("/api/admin/users", door, usersRoute);
app.use("/api/admin/ads", door, adsRoute);
app.use("/api/admin/hub", door, hubRoute);

// Websites - Sob website er list - Sobai dekhte parbe
app.use("/api/websites", websitesRoute);

// ============================================================================
// 6. 404 - KONO JANALA NAI!
// ============================================================================
app.use((req,res)=>{
  res.status(404).json({
    error: "🚫 Ekhane kono dorja/janala nai!",
    try: "Shudhu 1 ta dorja - /admin-login - Ar oita shudhu Maliker jonno - jsakir21@gmail.com",
    yourUrl: req.url,
    yourMethod: req.method,
    ip: req.ip,
    time: new Date().toISOString(),
    company: COMPANY
  });
});

// ============================================================================
// 7. GLOBAL ERROR - SERVER MORBE NA!
// ============================================================================
app.use((err, req, res, next)=>{
  console.error("❌ SERVER ERROR:", err.message);
  console.error("URL:", req.url);
  console.error("Time:", new Date().toISOString());
  res.status(500).json({
    error: "Server Error - Ostad ke janan!",
    message: err.message,
    time: new Date().toISOString()
  });
});

// ============================================================================
// 8. SERVER START
// ============================================================================
app.listen(PORT, ()=>{
  console.log("==================================================");
  console.log("🔥 SignalCraft COMPANY CENTRAL HUB - PRODUCTION v2.0");
  console.log("👑 Owner: jsakir21@gmail.com - Zakir Hussain");
  console.log("🚪 Doors: 1 - Windows: 0");
  console.log("🌐 Websites Connected: " + websites.length);
  console.log("🛠️  Tools: 15");
  console.log("🔮 Future: Joto website banaben, sob ekhane jog hobe!");
  console.log("📡 Port: " + PORT);
  console.log("==================================================");
});