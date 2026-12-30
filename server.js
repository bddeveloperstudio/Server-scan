// SignalCraft COMPANY CENTRAL HUB - ALL IN ONE - v4.0 - PART 1/2 - NO ERROR!
// Malik: Zakir Hussain - jsakir21@gmail.com
// Dorja: 1 ta - Janala: 0 ta - Shudhu Malik!
// Sob Website + Sob Tools + Vobissoter Sob Kichu - Ek File e!

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const https = require("https");
const http = require("http");
const net = require("net");
const dns = require("dns").promises;

const app = express();
const PORT = process.env.PORT || 3000;
const START_TIME = Date.now();

// 1. MALIK CONFIG
const OWNER_EMAIL = "jsakir21@gmail.com";
const ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key";
const COMPANY = "SignalCraft";
const OWNER_NAME = "Zakir Hussain";

// 2. WEBSITES REGISTER
let WEBSITES = [
  {
    id: "main",
    name: "Main Website - SignalCraft",
    repo: "JS-SignalCraft-",
    url: "https://bddeveloperstudio.github.io/JS-SignalCraft-",
    type: "Main Website",
    category: "Main",
    description: "Company er mul website - 15 ta tools ekhane dekhabe",
    status: "Live",
    owner: OWNER_EMAIL,
    createdAt: "2026-01-01",
    features: ["15 Tools", "AdSense", "Home", "About", "Contact", "Privacy"],
    visits: 0,
    lastActive: null
  },
  {
    id: "admin",
    name: "Admin Panel - SignalCraft",
    repo: "JS-SignalCraft-admin-",
    url: "https://bddeveloperstudio.github.io/JS-SignalCraft-admin-",
    type: "Admin Panel",
    category: "Admin",
    description: "Shudhu Malik dhukte parbe",
    status: "Live",
    owner: OWNER_EMAIL,
    createdAt: "2026-01-01",
    features: ["Dashboard", "Users", "Ads Control", "Websites Control"],
    visits: 0,
    lastActive: null,
    private: true,
    door: "/admin-login"
  },
  {
    id: "tools",
    name: "Net Tools Server - SignalCraft",
    repo: "Server-scan",
    url: "https://js-signalcraft-server.onrender.com",
    type: "Company Server - Central Hub",
    category: "Server",
    description: "Company er Central Hub Server",
    status: "Live",
    owner: OWNER_EMAIL,
    createdAt: "2026-01-01",
    features: ["15 Tools API", "Hub API", "Dashboard API", "Track API", "Admin Door"],
    visits: 0,
    lastActive: null
  }
];

// 3. COMPANY DATA - Sob site er data ekhane joma hobe
let COMPANY_DATA = {
  totalVisits: 0,
  totalUsers: 0,
  totalToolsUsed: 0,
  totalOrders: 0,
  totalRevenue: 0,
  logs: [],
  users: [],
  toolsStats: {},
  siteStats: {}
};

function addLog(log){
  COMPANY_DATA.logs.unshift(Object.assign({}, log, { time: new Date().toISOString() }));
  if(COMPANY_DATA.logs.length > 1000) COMPANY_DATA.logs.pop();
}

// 4. HELPERS
function fetchUrl(url){
  return new Promise((resolve)=>{
    try{
      let lib = url.startsWith("https") ? https : http;
      let req = lib.get(url, { timeout: 8000, headers: { "User-Agent": "SignalCraft-Scanner/1.0" } }, (res)=>{
        let d = "";
        res.on("data", (c)=>{ if(d.length < 10000) d += c; });
        res.on("end", ()=>resolve({ status: res.statusCode, headers: res.headers, body: d }));
      });
      req.on("timeout", ()=>{ req.destroy(); resolve({ status: 0, headers: {}, body: "" }); });
      req.on("error", (e)=>resolve({ status: 0, headers: {}, body: "", error: e.message }));
    }catch(e){ resolve({ status: 0, headers: {}, body: "", error: e.message }); }
  });
}

function checkPort(host, port){
  return new Promise((resolve)=>{
    let s = new net.Socket();
    s.setTimeout(2000);
    s.on("connect", ()=>{ s.destroy(); resolve({ port: port, open: true, status: "OPEN" }); });
    s.on("timeout", ()=>{ s.destroy(); resolve({ port: port, open: false, status: "CLOSED" }); });
    s.on("error", ()=>resolve({ port: port, open: false, status: "CLOSED" }));
    try{ s.connect(port, host); }catch(e){ resolve({ port: port, open: false, status: "CLOSED" }); }
  });
}

async function checkPortList(host, ports){
  let out = [];
  for(let p of ports){ let r = await checkPort(host, p); out.push(r); }
  return out;
}

function checkPasswordFull(pw){
  pw = pw || "";
  let s = 0;
  if(pw.length >= 8) s++;
  if(/[A-Z]/.test(pw)) s++;
  if(/[0-9]/.test(pw)) s++;
  if(/[^A-Za-z0-9]/.test(pw)) s++;
  let checks = [
    { name: "8+ Character", pass: pw.length >= 8 },
    { name: "Boro Hater Okkhor", pass: /[A-Z]/.test(pw) },
    { name: "Number", pass: /[0-9]/.test(pw) },
    { name: "Symbol", pass: /[^A-Za-z0-9]/.test(pw) }
  ];
  let crackTime = s <= 1 ? "1 Second e hack!" : s == 2 ? "1 Din e hack!" : s == 3 ? "1 Bochore hack!" : "100 Bochor eo hack hobe na!";
  let strength = s <= 1 ? "Very Weak" : s == 2 ? "Medium" : s == 3 ? "Strong" : "Very Strong";
  return { passwordLength: pw.length, score: s + "/4", strength: strength, checks: checks, crackTime: crackTime, advice: s < 4 ? "Aro strong koren!" : "Perfect Password!" };
}

function getDomain(url){
  try{ return new URL(url).hostname; }catch(e){ return url.replace("https://","").replace("http://","").split("/")[0]; }
}

// 5. MIDDLEWARE - CACHE - Eibar vul nai!
let CACHE = {};
function getCache(k){
  if(CACHE[k] && Date.now() - CACHE[k].time < 5 * 60 * 1000) return CACHE[k].val;
  return null;
}
function setCache(k, v){
  CACHE[k] = { time: Date.now(), val: v };
  let keys = Object.keys(CACHE);
  if(keys.length > 500) delete CACHE[keys[0]];
}

function logger(req, res, next){
  console.log("[" + new Date().toISOString() + "] " + req.method + " " + req.url + " - IP: " + req.ip);
  next();
}

let REQUESTS = {};
let BLOCKED = {};
function rateLimit(req, res, next){
  let ip = req.ip;
  let now = Date.now();
  if(BLOCKED[ip] && now - BLOCKED[ip] < 5 * 60 * 1000) return res.status(429).json({ error: "Apni 5 min er jonno block!" });
  if(!REQUESTS[ip]) REQUESTS[ip] = [];
  REQUESTS[ip] = REQUESTS[ip].filter((t)=>now - t < 60000);
  if(REQUESTS[ip].length > 30){ BLOCKED[ip] = now; return res.status(429).json({ error: "Beshi request! 1 min por try koren!" }); }
  REQUESTS[ip].push(now);
  next();
}

function door(req, res, next){
  let email = req.headers["x-owner-email"] || req.query.email || (req.body && req.body.email) || "";
  let key = req.headers["x-admin-key"] || req.query.key || (req.body && req.body.key) || "";
  console.log("DOOR TRY - IP: " + req.ip + " - Email: " + email);
  if(!email || !key) return res.status(403).json({ error: "DORJA BONDHO! Email + Key 2 tai lagbe!" });
  if(email !== OWNER_EMAIL) return res.status(403).json({ error: "DORJA BONDHO! Shudhu jsakir21@gmail.com dhukte parbe!" });
  if(key !== ADMIN_KEY) return res.status(403).json({ error: "CHABI VUL! Admin Key miltese na!" });
  console.log("DOOR OPEN - Welcome Ostad!");
  req.owner = { email: OWNER_EMAIL, name: OWNER_NAME, company: COMPANY };
  next();
}

// 6. SECURITY
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({
  origin: function(origin, cb){ return cb(null, true); },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-admin-key", "x-owner-email", "x-site-id"],
  credentials: true
}));
app.use(express.json({ limit: "200kb" }));
app.use(express.urlencoded({ extended: true, limit: "200kb" }));
app.use(logger);
app.use(rateLimit);

// 7. HOME + HEALTH
app.get("/", (req,res)=>{
  let uptimeSec = Math.floor((Date.now() - START_TIME) / 1000);
  res.json({
    company: COMPANY,
    owner: OWNER_EMAIL,
    ownerName: OWNER_NAME,
    message: "SignalCraft COMPANY CENTRAL HUB Cholche! PRODUCTION!",
    version: "4.0.0 - ALL IN ONE - PART 1 + PART 2 = 1 File!",
    type: "Central Hub - Sob Website er Maa Server!",
    uptime: uptimeSec + " seconds",
    totalWebsites: WEBSITES.length,
    websites: WEBSITES.map((w)=>({ id: w.id, name: w.name, url: w.url, status: w.status })),
    tools: 15,
    admin: "Locked - 1 Dorja Only - jsakir21@gmail.com",
    windows: 0,
    doors: 1,
    files: "Shudhu 1 ta file - server.js",
    status: "Powerful - Production"
  });
});

app.get("/health", (req,res)=>{
  res.json({ status: "OK", company: COMPANY, uptime: process.uptime(), memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + " MB", websites: WEBSITES.length, time: new Date().toISOString() });
});

// 8. 15 TOOLS - PART 1 - Shuru
app.get("/api/check", async (req,res)=>{
  let tool = (req.query.tool || "").trim();
  let url = (req.query.url || "").trim();
  let password = req.query.password || "";
  let start = Date.now();
  if(!tool) return res.json({ error: "Tool er naam den nai Ostad!" });
  if(!url && tool !== "Password Checker") return res.json({ error: "URL den nai Ostad!" });
  if(url && !url.startsWith("http")) url = "https://" + url;
  let cacheKey = tool + "_" + url + "_" + password;
  let cached = getCache(cacheKey);
  if(cached){
    let copy = Object.assign({}, cached, { cached: true, note: "Cache theke - Rocket Speed" });
    return res.json(copy);
  }
  let result = { tool: tool, url: url, time: new Date().toISOString(), server: "SignalCraft Central Hub - ALL IN ONE", version: "4.0 - NOT Demo" };
  try{
    let domain = url ? getDomain(url) : "";
    if(tool === "SSL Checker"){
      result.ssl = url.startsWith("https://") ? "OK - https ON" : "Missing - http only";
      result.score = url.startsWith("https://") ? 95 : 15;
      result.recommend = url.startsWith("https://") ? "SSL OK" : "Ekhoni SSL lagan! Cloudflare free SSL nen!";
    }
    else if(tool === "Password Checker"){
      let pwRes = checkPasswordFull(password);
      result.score = pwRes.score;
      result.strength = pwRes.strength;
      result.checks = pwRes.checks;
      result.crackTime = pwRes.crackTime;
      result.advice = pwRes.advice;
      result.passwordLength = pwRes.passwordLength;
    }
    else if(tool === "Fake Link Checker"){
      let bad = ["bit.ly","tinyurl","t.co","shorturl","free-money","free-taka","bkash-offer","bkash-bonus","bkash-verify","login-verify","verify-account","account-suspended","free-recharge",".tk",".ml",".ga",".cf",".gq","paypal-secure-login","facebook-login-verify","urgent-verify","click-here-win"];
      let found = bad.filter((b)=>url.toLowerCase().includes(b));
      let score = 100 - (found.length * 20);
      if(!url.startsWith("https://")) score -= 30;
      result.found = found;
      result.score = Math.max(0, score);
      result.fake = found.length > 0 ? "FAKE! " + found.length + " ta suspicious!" : (score < 70 ? "Sondhehojonok - https nai!" : "OK - Safe lagtese");
      result.advice = found.length > 0 ? "Ei link e Bkash / Password diben NA!" : "Tao login korar age domain dekhen!";
    }
    else if(tool === "Security Header Checker"){
      let d = await fetchUrl(url);
      let h = d.headers || {};
      let checks = [
        { name: "X-Frame-Options", value: h["x-frame-options"] || null, need: "Clickjacking theke bachay" },
        { name: "Content-Security-Policy", value: h["content-security-policy"] || null, need: "XSS theke bachay" },
        { name: "Strict-Transport-Security", value: h["strict-transport-security"] || null, need: "HTTPS force kore" },
        { name: "X-Content-Type-Options", value: h["x-content-type-options"] || null, need: "MIME attack theke bachay" },
        { name: "Referrer-Policy", value: h["referrer-policy"] || null, need: "Privacy" },
        { name: "Permissions-Policy", value: h["permissions-policy"] || null, need: "Camera/Mic block" }
      ];
      let passed = checks.filter((c)=>c.value).length;
      result.status = d.status;
      result.headers = checks.map((c)=>({ name: c.name, status: c.value ? "Found" : "Missing", value: c.value || "Nai", need: c.need }));
      result.score = Math.round((passed / checks.length) * 100);
      result.grade = result.score >= 80 ? "A" : result.score >= 50 ? "B" : "F";
    }
    else if(tool === "Port Scanner"){
      let ports = [21,22,23,25,80,443,3306,8080,8443,27017];
      let out = await checkPortList(domain, ports);
      result.ports = out;
      result.openCount = out.filter((p)=>p.open).length;
      let danger = false;
      for(let i = 0; i < out.length; i++){ if(out[i].open && [21,23,3306,27017].indexOf(out[i].port) !== -1) danger = true; }
      result.danger = danger ? "DANGER! Database port khola!" : "Database port bondho";
    }
    // PART 1 EKHANE SES - PART 2 EKHAN THEKE SHURU HOBE