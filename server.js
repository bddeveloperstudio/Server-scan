// SignalCraft COMPANY SERVER - PRODUCTION - NOT DEMO!
// Ostad: jsakir21@gmail.com - 1 Dorja, 0 Janala
// Version: 1.0 - Company Level - 2026

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const fs = require("fs");
const path = require("path");

const door = require("./middleware/door");
const rateLimit = require("./middleware/rateLimit");
const logger = require("./middleware/logger");
const toolsRoute = require("./routes/tools");
const adminRoute = require("./routes/admin");
const usersRoute = require("./routes/users");
const adsRoute = require("./routes/ads");
const websitesRoute = require("./routes/websites");

const app = express();
const PORT = process.env.PORT || 3000;
const START_TIME = Date.now();

// ===== 1. SECURITY - SOB JANALA BONDHO =====
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: "no-referrer" }
}));

// CORS - Shudhu apnar 3 ta site, ar keu na!
const ALLOWED_ORIGINS = [
  "https://bddeveloperstudio.github.io",
  "https://js-signalcraft-admin.onrender.com",
  "https://signalcraft.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000"
];
app.use(cors({
  origin: function(origin, cb){
    if(!origin) return cb(null, true);
    if(ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    return cb(new Error("CORS Blocked - Apni Malik er site theke asen nai!"));
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "x-admin-key", "x-owner-email"],
  credentials: true
}));

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(logger);
app.use(rateLimit);

// ===== 2. HEALTH CHECK - Server beche ache kina =====
app.get("/", (req,res)=>{
  let uptime = Math.floor((Date.now() - START_TIME)/1000);
  res.json({
    company: "SignalCraft",
    owner: "Zakir Hussain - jsakir21@gmail.com",
    message: "🔥 SignalCraft Company Server Cholche! PRODUCTION!",
    version: "1.0 - Production - NOT Demo",
    uptime: uptime + " seconds",
    tools: 15,
    admin: "Locked 🔒 - 1 Door Only - jsakir21@gmail.com",
    windows: 0,
    doors: 1,
    status: "Powerful ✅ - Production"
  });
});

app.get("/health", (req,res)=>{
  res.json({ status:"OK ✅", uptime: process.uptime(), memory: process.memoryUsage(), time: new Date().toISOString() });
});

// ===== 3. ROUTES =====
app.use("/api/check", toolsRoute);
app.use("/admin-login", door, adminRoute);
app.use("/api/admin/users", door, usersRoute);
app.use("/api/admin/ads", door, adsRoute);
app.use("/api/websites", websitesRoute);

// ===== 4. 404 - Kono Janala Nai =====
app.use((req,res)=>{
  res.status(404).json({
    error:"🚫 Ekhane kono dorja/janala nai!",
    try:"Shudhu 1 ta dorja - /admin-login - Ar oita shudhu Maliker jonno - jsakir21@gmail.com",
    ip: req.ip,
    time: new Date().toISOString()
  });
});

// ===== 5. GLOBAL ERROR - Server morbe na! =====
app.use((err, req, res, next)=>{
  console.error("SERVER ERROR:", err.message);
  res.status(500).json({ error:"Server Error - Ostad ke janan!", message: err.message });
});

app.listen(PORT, ()=>{
  console.log("==================================================");
  console.log("🔥 SignalCraft COMPANY SERVER - PRODUCTION");
  console.log("👑 Owner: jsakir21@gmail.com");
  console.log("🚪 Doors: 1 - Windows: 0");
  console.log("📡 Port: "+PORT);
  console.log("==================================================");
});