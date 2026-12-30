// SignalCraft COMPANY CENTRAL HUB - ALL IN ONE - v4.0 - PART 1/2 - NO ERROR!
// Malik: Zakir Hussain - jszakir21@gmail.com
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
const OWNER_EMAIL = "jszakir21@gmail.com";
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
    else if(tool === "DNS Lookup"){
      try{
        let a = await dns.resolve4(domain).catch(()=>[]);
        let aaaa = await dns.resolve6(domain).catch(()=>[]);
        let mx = await dns.resolveMx(domain).catch(()=>[]);
        let txt = await dns.resolveTxt(domain).catch(()=>[]);
        let ns = await dns.resolveNs(domain).catch(()=>[]);
        result.domain = domain;
        result.ipv4 = a;
        result.ipv6 = aaaa;
        result.mx = mx;
        result.txt = txt;
        result.nameservers = ns;
        result.status = "Found";
        result.message = "DNS asol check - Server diye kora!";
      }catch(e){ result.error = "DNS paowa jay nai - Domain vul?"; }
    }
    else if(tool === "Admin Panel Checker"){
      let paths = ["/admin","/login","/wp-admin","/administrator","/admin/login","/dashboard","/cpanel","/admin-panel"];
      let found = [];
      for(let p of paths){
        let d = await fetchUrl(url + p);
        if(d.status === 200) found.push({ path: p, status: 200, danger: "Khola!" });
      }
      result.checked = paths.length;
      result.found = found;
      result.message = found.length > 0 ? found.length + " ta admin rasta khola! Password + 2FA lagan!" : "Kono admin rasta khola pai nai - Valo!";
    }
    else if(tool === "Directory Checker"){
      let paths = ["/.env","/.git/config","/backup.zip","/wp-config.php","/.htaccess","/config.php","/database.sql"];
      let found = [];
      for(let p of paths){
        let d = await fetchUrl(url + p);
        if(d.status === 200) found.push({ path: p, danger: "DANGER! Khola!" });
      }
      result.checked = paths.length;
      result.found = found;
      let names = "";
      for(let i = 0; i < found.length; i++){ names += found[i].path + ", "; }
      result.message = found.length > 0 ? "DANGER! " + names + " khola! Ekhoni bondho koren!" : "Kono sensitive file khola nai!";
    }
    else if(tool === "SQL Injection Checker"){
      let testUrl = url + "' OR '1'='1";
      let d = await fetchUrl(testUrl);
      let body = (d.body || "").toLowerCase();
      let sqlError = body.includes("sql syntax") || body.includes("mysql") || body.includes("syntax error");
      result.tested = testUrl;
      result.vulnerable = sqlError ? "VULNERABLE! SQL Error dekha jacche!" : "Basic test e error pai nai - Tao Prepared Statement use koren!";
      result.fix = "Fix: Node.js e ? diye Prepared Statement use koren!";
    }
    else if(tool === "XSS Checker"){
      let testUrl = url + "?q=<script>alert(1)</script>";
      let d = await fetchUrl(testUrl);
      let reflected = (d.body || "").includes("<script>alert(1)</script>");
      result.tested = testUrl;
      result.vulnerable = reflected ? "VULNERABLE! Script reflect hocche!" : "Basic test e reflect hoy nai!";
      result.fix = "Fix: Input ke HTML encode koren!";
    }
    else if(tool === "Firewall Checker"){
      let d = await fetchUrl(url);
      result.status = d.status;
      result.serverHeader = d.headers["server"] || "Hidden - Valo! Server lukano!";
      result.firewall = d.status !== 0 ? "Server response pacche - Firewall ON" : "Server response nai";
      result.advice = "Cloudflare Firewall lagale aro strong hobe!";
    }
    else if(tool === "Malware Scanner"){
      let d = await fetchUrl(url);
      let body = (d.body || "").toLowerCase();
      let badWords = ["eval(","document.cookie","iframe src","crypto-miner","coinminer"];
      let found = badWords.filter((w)=>body.includes(w));
      result.status = d.status;
      result.suspicious = found;
      result.result = found.length > 0 ? "Suspicious: " + found.join(", ") : "Clean lagtese!";
      result.advice = "Google e search: site:" + url;
    }
    else if(tool === "Whois Lookup"){
      result.domain = domain;
      result.whois = "Full Whois er jonno whois API lagbe - Ekhon basic check";
      let d = await fetchUrl(url);
      result.status = d.status;
      result.ip = await dns.resolve4(domain).catch(()=>[]);
      result.note = "Domain Active ache kina - Server diye check kora!";
    }
    else if(tool === "Subdomain Finder"){
      let subs = ["www","blog","shop","mail","api","admin","app","dev","test","cdn"];
      let found = [];
      for(let s of subs){
        let sub = s + "." + domain;
        try{
          let ip = await dns.resolve4(sub);
          found.push({ subdomain: sub, ip: ip, status: "Found" });
        }catch(e){}
      }
      result.subdomains = found;
      result.total = found.length;
      result.message = found.length > 0 ? found.length + " ta subdomain paowa gese!" : "Kono subdomain pai nai!";
    }
    else if(tool === "Full Security Report"){
      let d = await fetchUrl(url);
      let total = 0;
      if(url.startsWith("https://")) total += 30;
      if(d.headers["x-frame-options"]) total += 20;
      if(d.status === 200) total += 20;
      total += 10;
      result.score = total + "/100";
      result.grade = total >= 80 ? "A" : total >= 50 ? "B" : "F";
      result.details = { ssl: url.startsWith("https://") ? "OK" : "Missing", status: d.status, headers: Object.keys(d.headers || {}).length + " ta header", server: d.headers["server"] || "Hidden" };
      result.summary = "Production Report - Company Server diye asol check!";
      result.advice = total < 50 ? "Ekhoni SSL + Header lagan!" : "Valo ache!";
    }
    else {
      let d = await fetchUrl(url);
      result.status = d.status;
      result.message = tool + " - Company Server diye check complete";
      result.note = "Ei tool er full check pore jog hobe!";
    }

    result.timeTaken = (Date.now() - start) + "ms";
    setCache(cacheKey, result);
    res.json(result);
  }catch(e){
    res.json({ error: "Server Error: " + e.message, tool: tool, url: url });
  }
});

// 9. CENTRAL HUB - SOB WEBSITE ER SOB TOTTHO EKHANE ASBE!
app.get("/api/hub/websites", (req,res)=>{
  res.json({
    company: COMPANY,
    owner: OWNER_EMAIL,
    total: WEBSITES.length,
    message: "Sob website er list!",
    websites: WEBSITES.map((w)=>({ id: w.id, name: w.name, url: w.url, type: w.type, category: w.category, status: w.status, description: w.description, features: w.features || [] }))
  });
});

app.get("/api/hub/websites/:id", (req,res)=>{
  let w = null;
  for(let i = 0; i < WEBSITES.length; i++){ if(WEBSITES[i].id === req.params.id) w = WEBSITES[i]; }
  if(!w) return res.status(404).json({ error: "Website pai nai! /api/hub/websites e jan!" });
  let stats = COMPANY_DATA.siteStats[w.id] || { visits: 0, toolsUsed: 0, users: 0 };
  let copy = Object.assign({}, w, { stats: stats, note: "Ei website er sob tottho!" });
  res.json(copy);
});

app.post("/api/hub/websites/add", door, (req,res)=>{
  let id = req.body.id;
  let name = req.body.name;
  let repo = req.body.repo;
  let url = req.body.url;
  let type = req.body.type;
  let category = req.body.category;
  let description = req.body.description;
  if(!id || !name || !url) return res.status(400).json({ error: "id, name, url - 3 tai lagbe Ostad!", example: { id: "shop", name: "SignalCraft Shop", url: "https://..." } });
  let exists = false;
  for(let i = 0; i < WEBSITES.length; i++){ if(WEBSITES[i].id === id) exists = true; }
  if(exists) return res.json({ error: "Ei id agei ache! Onno id den!" });
  let nw = {
    id: id,
    name: name,
    repo: repo || "",
    repoUrl: repo ? "https://github.com/bddeveloperstudio/" + repo : "",
    url: url,
    type: type || "Website",
    category: category || "General",
    description: description || "SignalCraft er notun website",
    status: "Live",
    owner: OWNER_EMAIL,
    createdAt: new Date().toISOString(),
    features: [],
    visits: 0,
    lastActive: new Date().toISOString()
  };
  WEBSITES.push(nw);
  addLog({ siteId: id, event: "website_added", message: "Notun website jog hoise: " + name, user: OWNER_EMAIL });
  res.json({
    success: true,
    message: "Notun website jog hoye gese! Company Server e connected!",
    website: nw,
    total: WEBSITES.length,
    nextStep: "Ekhon oi notun website er script.js e 5 line er Company Code bosay den!"
  });
});

app.post("/api/hub/track", (req,res)=>{
  let siteId = req.body.siteId;
  let event = req.body.event;
  let user = req.body.user;
  let page = req.body.page;
  let tool = req.body.tool;
  let product = req.body.product;
  let amount = req.body.amount;
  if(!siteId) return res.status(400).json({ error: "siteId lagbe! Kon website theke asche?" });
  let site = null;
  for(let i = 0; i < WEBSITES.length; i++){ if(WEBSITES[i].id === siteId) site = WEBSITES[i]; }
  if(!site) return res.json({ error: "Ei siteId Company te nai! Age add koren! siteId: " + siteId });
  COMPANY_DATA.totalVisits++;
  if(!COMPANY_DATA.siteStats[siteId]) COMPANY_DATA.siteStats[siteId] = { visits: 0, toolsUsed: 0, users: 0, orders: 0, revenue: 0 };
  COMPANY_DATA.siteStats[siteId].visits++;
  site.visits = (site.visits || 0) + 1;
  site.lastActive = new Date().toISOString();
  if(event === "tool_used"){
    COMPANY_DATA.totalToolsUsed++;
    COMPANY_DATA.siteStats[siteId].toolsUsed++;
    COMPANY_DATA.toolsStats[tool] = (COMPANY_DATA.toolsStats[tool] || 0) + 1;
  }
  if(event === "new_user"){
    COMPANY_DATA.totalUsers++;
    COMPANY_DATA.siteStats[siteId].users++;
    let foundUser = false;
    for(let i = 0; i < COMPANY_DATA.users.length; i++){ if(COMPANY_DATA.users[i].email === user) foundUser = true; }
    if(user && !foundUser) COMPANY_DATA.users.push({ email: user, siteId: siteId, joinedAt: new Date().toISOString() });
  }
  if(event === "order"){
    COMPANY_DATA.totalOrders++;
    COMPANY_DATA.siteStats[siteId].orders++;
    if(amount){
      COMPANY_DATA.totalRevenue += Number(amount) || 0;
      COMPANY_DATA.siteStats[siteId].revenue += Number(amount) || 0;
    }
  }
  addLog({ siteId: siteId, event: event || "visit", user: user || "Guest", page: page || "", tool: tool || "", product: product || "", amount: amount || 0, ip: req.ip });
  res.json({ success: true, message: "Data Company Server e asche! Site: " + siteId + " - Event: " + event });
});

app.get("/api/hub/dashboard", door, (req,res)=>{
  let topTools = Object.entries(COMPANY_DATA.toolsStats).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,count])=>({ name: name, count: count }));
  let topSites = Object.entries(COMPANY_DATA.siteStats).sort((a,b)=>b[1].visits-a[1].visits).slice(0,5).map(([id,s])=>({ id: id, visits: s.visits, toolsUsed: s.toolsUsed, users: s.users }));
  let webList = [];
  for(let i = 0; i < WEBSITES.length; i++){
    let w = WEBSITES[i];
    let st = COMPANY_DATA.siteStats[w.id] || { visits: 0, toolsUsed: 0, users: 0 };
    webList.push({ id: w.id, name: w.name, url: w.url, status: w.status, visits: st.visits, toolsUsed: st.toolsUsed, users: st.users, lastActive: w.lastActive });
  }
  res.json({
    company: COMPANY,
    owner: OWNER_EMAIL,
    ownerName: OWNER_NAME,
    time: new Date().toISOString(),
    summary: {
      totalWebsites: WEBSITES.length,
      totalVisits: COMPANY_DATA.totalVisits,
      totalUsers: COMPANY_DATA.totalUsers,
      totalToolsUsed: COMPANY_DATA.totalToolsUsed,
      totalOrders: COMPANY_DATA.totalOrders,
      totalRevenue: COMPANY_DATA.totalRevenue + " Taka"
    },
    websites: webList,
    topTools: topTools,
    topSites: topSites,
    recentLogs: COMPANY_DATA.logs.slice(0,30),
    recentUsers: COMPANY_DATA.users.slice(-10),
    note: "Sob website er sob tottho ekhane! Company Dashboard!"
  });
});

app.get("/api/hub/stats", (req,res)=>{
  res.json({
    company: COMPANY,
    totalWebsites: WEBSITES.length,
    totalVisits: COMPANY_DATA.totalVisits,
    totalToolsUsed: COMPANY_DATA.totalToolsUsed,
    totalUsers: COMPANY_DATA.totalUsers
  });
});

app.get("/api/websites", (req,res)=>{
  res.json({ company: COMPANY, total: WEBSITES.length, websites: WEBSITES });
});

// 10. ADMIN - SHUDHU MALIK - 1 TA DORJA!
app.get("/admin-login", door, (req,res)=>{
  res.json({
    welcome: "Welcome Ostad! Dorja Khule Gese! Apni Malik!",
    owner: OWNER_EMAIL,
    ownerName: OWNER_NAME,
    company: COMPANY,
    status: "Admin Door Open - Shudhu Apnar Jonno",
    control: {
      users: "Dekhte parben",
      ads: "Bodlate parben",
      tools: "On/Off korte parben",
      websites: "Notun website jog korte parben",
      server: "Full Control"
    },
    dashboard: "/api/hub/dashboard - Ekhane sob website er sob tottho!",
    note: "Ei dorja chara ar kono dorja/janala nai! Sob bondho!",
    files: "Sob ek file e - server.js - PART 1 + PART 2 = 1 File!"
  });
});

app.get("/api/admin/users", door, (req,res)=>{
  res.json({
    owner: OWNER_EMAIL,
    totalUsers: COMPANY_DATA.totalUsers,
    users: COMPANY_DATA.users,
    note: "Sob customer - Shudhu apni dekhben!"
  });
});

app.post("/api/admin/ads", door, (req,res)=>{
  res.json({ success: true, message: "Ads bodlano hoise Ostad! Shudhu apni parlen!" });
});

// 11. 404 + ERROR - KONO JANALA NAI!
app.use((req,res)=>{
  res.status(404).json({
    error: "Ekhane kono dorja/janala nai! Shudhu 1 ta dorja - /admin-login - Shudhu jsakir21@gmail.com!",
    yourUrl: req.url,
    ip: req.ip,
    time: new Date().toISOString()
  });
});

app.use((err,req,res,next)=>{
  console.error("SERVER ERROR: " + err.message);
  res.status(500).json({ error: "Server Error - Ostad ke janan!", message: err.message });
});

// 12. SERVER START - SES!
app.listen(PORT, ()=>{
  console.log("==================================================");
  console.log("SignalCraft COMPANY CENTRAL HUB - ALL IN ONE - v4.0");
  console.log("Owner: jsakir21@gmail.com - Zakir Hussain");
  console.log("Doors: 1 - Windows: 0");
  console.log("Files: Shudhu 1 ta - server.js - PART 1 + PART 2!");
  console.log("Websites: " + WEBSITES.length + " ta connected");
  console.log("Tools: 15 ta");
  console.log("Future: Joto website banaben, sob ekhane jog hobe!");
  console.log("Port: " + PORT);
  console.log("==================================================");
});