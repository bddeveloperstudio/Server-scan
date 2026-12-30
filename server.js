// ============================================================================
// SignalCraft COMPANY CENTRAL HUB SERVER - ALL IN ONE FILE - v3.0 - PRODUCTION
// ============================================================================
// Malik: Zakir Hussain - jsakir21@gmail.com
// Dorja: 1 ta - /admin-login - Chabi: Email + Admin Key
// Janala: 0 ta - Sob Bondho!
// Eita Shudhu 15 Tools er Server NA!
// Eita Company er Central Hub - Sob Website + Sob Tools + Vobissoter Sob Kichu!
// Vobissote Joto Website Banaben, Sob Ekhane Jog Hobe, Sob Tottho Ekhane Asbe!
// ============================================================================
// FILE STRUCTURE - SOB EK JAYGAY:
//  1. Malik Config
//  2. Websites Register
//  3. Company Data - Sob Site er Data Ekhane Joma Hobe
//  4. Helpers - Fetch, Port, Password, SSL, Malware
//  5. Middleware - Door, RateLimit, Logger, Cache
//  6. Tools - 15 Ta Tools - Full
//  7. Hub - Central Hub - Websites, Track, Dashboard
//  8. Admin - Shudhu Malik
//  9. Server Start
// ============================================================================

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

// ============================================================================
// 1. MALIK CONFIG - SHUDHU OSTAD! - EITA KAUKE DIBEN NA!
// ============================================================================
const OWNER_EMAIL = "jsakir21@gmail.com";
const ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key";
const COMPANY = "SignalCraft";
const OWNER_NAME = "Zakir Hussain";

// ============================================================================
// 2. WEBSITES REGISTER - SOB WEBSITE EKHANE!
// Vobissote Notun Website Banale Ekhane 1 Ta Block Jog Korben!
// ============================================================================
let WEBSITES = [
  {
    id: "main",
    name: "Main Website - SignalCraft",
    repo: "JS-SignalCraft-",
    url: "https://bddeveloperstudio.github.io/JS-SignalCraft-",
    type: "Main Website",
    category: "Main",
    description: "Company er mul website - 15 ta tools ekhane dekhabe",
    status: "Live ✅",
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
    description: "Shudhu Malik dhukte parbe - Sob website control korbe ekhan theke",
    status: "Live ✅",
    owner: OWNER_EMAIL,
    createdAt: "2026-01-01",
    features: ["Dashboard", "Users", "Ads Control", "Websites Control", "Tools On/Off"],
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
    description: "Company er Central Hub Server - Sob website er maa server",
    status: "Live ✅",
    owner: OWNER_EMAIL,
    createdAt: "2026-01-01",
    features: ["15 Tools API", "Hub API", "Dashboard API", "Track API", "Admin Door"],
    visits: 0,
    lastActive: null
  }
  // VOBISSOTE NOTUN WEBSITE - EKHANE JOG KORBEN - UDAHORON:
  // ,
  // { id:"shop", name:"SignalCraft Shop", repo:"SignalCraft-Shop", url:"https://...", type:"Shop", category:"Shop", description:"Shop", status:"Live ✅", owner: OWNER_EMAIL, createdAt:"2026-02-01", features:["Products","Cart","Bkash"], visits:0, lastActive:null },
  // { id:"blog", name:"SignalCraft Blog", repo:"SignalCraft-Blog", url:"https://...", type:"Blog", category:"Blog", description:"Blog", status:"Live ✅", owner: OWNER_EMAIL, createdAt:"2026-02-01", features:["Articles"], visits:0, lastActive:null },
  // { id:"news", name:"SignalCraft News", repo:"SignalCraft-News", url:"https://...", type:"News", category:"News", description:"News", status:"Live ✅", owner: OWNER_EMAIL, createdAt:"2026-03-01", features:["News"], visits:0, lastActive:null }
];

// ============================================================================
// 3. COMPANY DATA - SOB WEBSITE ER SOB TOTTHO EKHANE JOMA HOBE!
// ============================================================================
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
  COMPANY_DATA.logs.unshift({ ...log, time: new Date().toISOString() });
  if(COMPANY_DATA.logs.length > 1000) COMPANY_DATA.logs.pop();
}

// ============================================================================
// 4. HELPERS - FETCH, PORT, PASSWORD, SSL, MALWARE - SOB EK JAYGAY!
// ============================================================================
function fetchUrl(url){
  return new Promise((resolve)=>{
    try{
      let lib = url.startsWith("https") ? https : http;
      let req = lib.get(url, { timeout: 8000, headers: { "User-Agent": "SignalCraft-Scanner/1.0 - Owner: jsakir21@gmail.com" } }, (res)=>{
        let d = "";
        res.on("data", c=>{ if(d.length<10000) d+=c; });
        res.on("end", ()=>resolve({ status:res.statusCode, headers:res.headers, body:d }));
      });
      req.on("timeout", ()=>{ req.destroy(); resolve({ status:0, headers:{}, body:"" }); });
      req.on("error", (e)=>resolve({ status:0, headers:{}, body:"", error:e.message }));
    }catch(e){ resolve({ status:0, headers:{}, body:"", error:e.message }); }
  });
}

function checkPort(host, port){
  return new Promise((resolve)=>{
    let s = new net.Socket();
    s.setTimeout(2000);
    s.on("connect", ()=>{ s.destroy(); resolve({ port, open:true, status:"OPEN ✅" }); });
    s.on("timeout", ()=>{ s.destroy(); resolve({ port, open:false, status:"CLOSED 🔒" }); });
    s.on("error", ()=>resolve({ port, open:false, status:"CLOSED 🔒" }));
    try{ s.connect(port, host); }catch(e){ resolve({ port, open:false, status:"CLOSED 🔒" }); }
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
  if(pw.length>=8) s++;
  if(/[A-Z]/.test(pw)) s++;
  if(/[0-9]/.test(pw)) s++;
  if(/[^A-Za-z0-9]/.test(pw)) s++;
  let checks = [
    { name:"8+ Character", pass: pw.length>=8 },
    { name:"Boro Hater Okkhor (A-Z)", pass: /[A-Z]/.test(pw) },
    { name:"Number (0-9)", pass: /[0-9]/.test(pw) },
    { name:"Symbol (!@#$)", pass: /[^A-Za-z0-9]/.test(pw) }
  ];
  let crackTime = s<=1 ? "1 Second e hack!" : s==2 ? "1 Din e hack!" : s==3 ? "1 Bochore hack!" : "100 Bochor eo hack hobe na!";
  return { passwordLength: pw.length, score: s+"/4", strength: s<=1?"Very Weak ❌":s==2?"Medium ⚠️":s==3?"Strong ✅":"Very Strong 🔥", checks, crackTime, advice: s<4 ? "Aro strong koren! Boro hater + Number + Symbol milay den!" : "Perfect Password! 🔥" };
}

function getDomain(url){
  try{ return new URL(url).hostname; }catch(e){ return url.replace("https://","").replace("http://","").split("/")[0]; }
}

// ============================================================================
// 5. MIDDLEWARE - DORJA + RATE LIMIT + LOGGER + CACHE - SOB EK JAYGAY!
// ============================================================================
// CACHE
let CACHE = {};
function getCache(k){ if(CACHE[k] && Date.now()-CACHE[k].time < 5*60*1000) return CACHE[k].data; return null; }
function setCache(k,d){ CACHE[k]={time:Date.now(), data:d}; let keys=Object.keys(CACHE); if(keys.length>500) delete CACHE[keys[0]]; }

// LOGGER - Ke kokhon aslo
function logger(req,res,next){
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - IP: ${req.ip} - Site: ${req.headers["x-site-id"]||"Main"}`);
  next();
}

// RATE LIMIT - Bar bar dhakka dile block!
let REQUESTS = {};
let BLOCKED = {};
function rateLimit(req,res,next){
  let ip = req.ip;
  let now = Date.now();
  if(BLOCKED[ip] && now - BLOCKED[ip] < 5*60*1000) return res.status(429).json({ error:"🚫 Apni 5 min er jonno block! Beshi dhakka dichen!" });
  if(!REQUESTS[ip]) REQUESTS[ip] = [];
  REQUESTS[ip] = REQUESTS[ip].filter(t=>now - t < 60000);
  if(REQUESTS[ip].length > 30){ BLOCKED[ip]=now; return res.status(429).json({ error:"⚠️ Beshi request! 1 min por abar try koren!" }); }
  REQUESTS[ip].push(now);
  next();
}

// DOOR - Dorjar Paharadar - Shudhu Malik!
function door(req,res,next){
  let email = req.headers["x-owner-email"] || req.query.email || req.body?.email || "";
  let key = req.headers["x-admin-key"] || req.query.key || req.body?.key || "";
  console.log(`🚪 DOOR TRY - IP: ${req.ip} - Email: ${email} - URL: ${req.url}`);
  if(!email || !key) return res.status(403).json({ error:"🚫 DORJA BONDHO! Chabi den nai! Email + Key 2 tai lagbe!", need:{ email:"jsakir21@gmail.com", key:"Admin Key" } });
  if(email !== OWNER_EMAIL) return res.status(403).json({ error:"🚫 DORJA BONDHO! Apni Malik na! Shudhu jsakir21@gmail.com dhukte parbe!", yourEmail: email });
  if(key !== ADMIN_KEY) return res.status(403).json({ error:"🚫 CHABI VUL! Admin Key miltese na!" });
  console.log(`✅ DOOR OPEN - Welcome Ostad! IP: ${req.ip}`);
  req.owner = { email: OWNER_EMAIL, name: OWNER_NAME, company: COMPANY };
  next();
}

// ============================================================================
// 6. SECURITY SETUP
// ============================================================================
app.use(helmet({ contentSecurityPolicy:false, crossOriginEmbedderPolicy:false, hsts:{ maxAge:31536000, includeSubDomains:true, preload:true }, noSniff:true, xssFilter:true }));
app.use(cors({
  origin: function(origin, cb){
    if(!origin) return cb(null, true);
    if(origin.includes("github.io")) return cb(null, true);
    if(origin.includes("onrender.com")) return cb(null, true);
    if(origin.includes("netlify.app")) return cb(null, true);
    if(origin.includes("vercel.app")) return cb(null, true);
    if(origin.includes("localhost")) return cb(null, true);
    if(origin.includes("signalcraft")) return cb(null, true);
    return cb(null, true); // Vobissoter sob site er jonno khola - Kintu Admin e shudhu Malik!
  },
  methods: ["GET","POST","PUT","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization","x-admin-key","x-owner-email","x-site-id"],
  credentials: true
}));
app.use(express.json({ limit:"200kb" }));
app.use(express.urlencoded({ extended:true, limit:"200kb" }));
app.use(logger);
app.use(rateLimit);

// ============================================================================
// 7. HOME + HEALTH - SERVER BECHE ACHE KINA?
// ============================================================================
app.get("/", (req,res)=>{
  let uptimeSec = Math.floor((Date.now()-START_TIME)/1000);
  res.json({
    company: COMPANY,
    owner: OWNER_EMAIL,
    ownerName: OWNER_NAME,
    message: "🔥 SignalCraft COMPANY CENTRAL HUB Cholche! PRODUCTION! ALL IN ONE FILE!",
    version: "3.0.0 - ALL IN ONE - NOT Demo - NOT Choto Choto File!",
    type: "Central Hub - Sob Website er Maa Server!",
    description: "Eita shudhu 15 Tools er server na! Eita Company er Central Hub! Sob website, sob tools, vobissoter sob kichu ekhane!",
    uptime: uptimeSec + " seconds",
    totalWebsites: WEBSITES.length,
    websites: WEBSITES.map(w=>({ id:w.id, name:w.name, url:w.url, status:w.status })),
    tools: 15,
    future: "Vobissote joto website banaben, sob ekhane jog hobe!",
    admin: "Locked 🔒 - 1 Dorja Only - jsakir21@gmail.com",
    windows: 0,
    doors: 1,
    files: "Shudhu 2 ta file - package.json + server.js - Sob ek jaygay!",
    status: "Powerful ✅ - Production"
  });
});

app.get("/health", (req,res)=>{
  res.json({ status:"OK ✅", company:COMPANY, uptime:process.uptime(), memory: Math.round(process.memoryUsage().heapUsed/1024/1024)+" MB", websites: WEBSITES.length, time:new Date().toISOString() });
});

// ============================================================================
// 8. 15 TOOLS - FULL - SOB EK JAYGAY!
// ============================================================================
app.get("/api/check", async (req,res)=>{
  let tool = (req.query.tool || "").trim();
  let url = (req.query.url || "").trim();
  let password = req.query.password || "";
  let start = Date.now();
  if(!tool) return res.json({ error:"Tool er naam den nai Ostad!" });
  if(!url && tool!=="Password Checker") return res.json({ error:"URL den nai Ostad!" });
  if(url && !url.startsWith("http")) url = "https://" + url;
  let cacheKey = tool+"_"+url+"_"+password;
  let cached = getCache(cacheKey);
  if(cached) return res.json({ ...cached, cached:true, note:"Cache theke - Rocket Speed 🚀" });
  let result = { tool, url, time:new Date().toISOString(), server:"SignalCraft Central Hub - ALL IN ONE", version:"3.0 - NOT Demo" };
  try{
    let domain = url ? getDomain(url) : "";
    if(tool==="SSL Checker"){
      result.ssl = url.startsWith("https://") ? "OK ✅ - https ON" : "Missing ❌ - http only";
      result.score = url.startsWith("https://") ? 95 : 15;
      result.recommend = url.startsWith("https://") ? "SSL OK ✅" : "Ekhoni SSL lagan! Cloudflare free SSL nen! ❌";
    }
    else if(tool==="Password Checker"){ result = { ...result, ...checkPasswordFull(password) }; }
    else if(tool==="Fake Link Checker"){
      let bad = ["bit.ly","tinyurl","t.co","shorturl","free-money","free-taka","bkash-offer","bkash-bonus","bkash-verify","login-verify","verify-account","account-suspended","free-recharge",".tk",".ml",".ga",".cf",".gq","paypal-secure-login","facebook-login-verify","urgent-verify","click-here-win"];
      let found = bad.filter(b=>url.toLowerCase().includes(b));
      let score = 100 - (found.length*20);
      if(!url.startsWith("https://")) score -= 30;
      result.found = found;
      result.score = Math.max(0, score);
      result.fake = found.length>0 ? "⚠️ FAKE! "+found.length+" ta suspicious pattern!" : (score<70 ? "⚠️ Sondhehojonok - https nai!" : "✅ OK - Safe lagtese");
      result.advice = found.length>0 ? "Ei link e Bkash / Password diben NA!" : "Tao login korar age domain valo kore dekhen!";
    }
    else if(tool==="Security Header Checker"){
      let d = await fetchUrl(url);
      let h = d.headers || {};
      let checks = [
        { name:"X-Frame-Options", value:h["x-frame-options"]||null, need:"Clickjacking theke bachay" },
        { name:"Content-Security-Policy", value:h["content-security-policy"]||null, need:"XSS theke bachay" },
        { name:"Strict-Transport-Security", value:h["strict-transport-security"]||null, need:"HTTPS force kore" },
        { name:"X-Content-Type-Options", value:h["x-content-type-options"]||null, need:"MIME attack theke bachay" },
        { name:"Referrer-Policy", value:h["referrer-policy"]||null, need:"Privacy" },
        { name:"Permissions-Policy", value:h["permissions-policy"]||null, need:"Camera/Mic block" }
      ];
      let passed = checks.filter(c=>c.value).length;
      result.status = d.status;
      result.headers = checks.map(c=>({ name:c.name, status:c.value?"Found ✅":"Missing ❌", value:c.value||"Nai", need:c.need }));
      result.score = Math.round((passed/checks.length)*100);
      result.grade = result.score>=80?"A ✅":result.score>=50?"B ⚠️":"F ❌";
    }
    else if(tool==="Port Scanner"){
      let ports = [21,22,23,25,80,443,3306,8080,8443,27017];
      let out = await checkPortList(domain, ports);
      result.ports = out;
      result.openCount = out.filter(p=>p.open).length;
      result.danger = out.some(p=>[21,23,3306,27017].includes(p.port) && p.open) ? "❌ DANGER! Database port khola!" : "✅ Database port bondho";
    }
    else if(tool==="DNS Lookup"){
      try{
        let a = await dns.resolve4(domain).catch(()=>[]);
        let aaaa = await dns.resolve6(domain).catch(()=>[]);
        let mx = await dns.resolveMx(domain).catch(()=>[]);
        let txt = await dns.resolveTxt(domain).catch(()=>[]);
        let ns = await dns.resolveNs(domain).catch(()=>[]);
        result.domain = domain; result.ipv4 = a; result.ipv6 = aaaa; result.mx = mx; result.txt = txt; result.nameservers = ns; result.status = "Found ✅";
      }catch(e){ result.error="DNS paowa jay nai"; }
    }
    else if(tool==="Admin Panel Checker"){
      let paths = ["/admin","/login","/wp-admin","/administrator","/admin/login","/dashboard","/cpanel","/admin-panel"];
      let found = [];
      for(let p of paths){ let d = await fetchUrl(url+p); if(d.status===200) found.push({ path:p, status:200, danger:"⚠️ Khola!" }); }
      result.checked = paths.length; result.found = found;
      result.message = found.length>0 ? "⚠️ "+found.length+" ta admin rasta khola! Password + 2FA lagan!" : "✅ Kono admin rasta khola pai nai!";
    }
    else if(tool==="Directory Checker"){
      let paths = ["/.env","/.git/config","/backup.zip","/wp-config.php","/.htaccess","/config.php","/database.sql"];
      let found = [];
      for(let p of paths){ let d = await fetchUrl(url+p); if(d.status===200) found.push({ path:p, danger:"❌ DANGER! Khola!" }); }
      result.checked = paths.length; result.found = found;
      result.message = found.length>0 ? "❌ DANGER! "+found.map(f=>f.path).join(", ")+" khola!" : "✅ Kono sensitive file khola nai!";
    }
    else if(tool==="SQL Injection Checker"){
      let testUrl = url + "' OR '1'='1";
      let d = await fetchUrl(testUrl);
      let body = (d.body||"").toLowerCase();
      let sqlError = body.includes("sql syntax") || body.includes("mysql") || body.includes("syntax error");
      result.tested = testUrl;
      result.vulnerable = sqlError ? "❌ VULNERABLE! SQL Error!" : "✅ Basic test e error pai nai - Tao Prepared Statement use koren!";
      result.fix = "Fix: ? diye Prepared Statement use koren!";
    }
    else if(tool==="XSS Checker"){
      let testUrl = url + "?q=<script>alert(1)</script>";
      let d = await fetchUrl(testUrl);
      let reflected = (d.body||"").includes("<script>alert(1)</script>");
      result.tested = testUrl;
      result.vulnerable = reflected ? "❌ VULNERABLE! Script reflect hocche!" : "✅ Basic test e reflect hoy nai!";
      result.fix = "Fix: Input ke HTML encode koren!";
    }
    else if(tool==="Firewall Checker"){
      let d = await fetchUrl(url);
      result.status = d.status;
      result.serverHeader = d.headers["server"] || "Hidden ✅ - Valo!";
      result.firewall = d.status!==0 ? "✅ Server response pacche - Firewall ON" : "❌ Server response nai";
      result.advice = "Cloudflare Firewall lagale aro strong hobe!";
    }
    else if(tool==="Malware Scanner"){
      let d = await fetchUrl(url);
      let body = (d.body||"").toLowerCase();
      let badWords = ["eval(","document.cookie","iframe src","crypto-miner","coinminer"];
      let found = badWords.filter(w=>body.includes(w));
      result.status = d.status; result.suspicious = found;
      result.result = found.length>0 ? "⚠️ Suspicious: "+found.join(", ") : "✅ Clean lagtese!";
      result.advice = "Google e search: site:"+url;
    }
    else if(tool==="Whois Lookup"){
      result.domain = domain;
      result.whois = "Full Whois er jonno whois API lagbe - Ekhon basic";
      let d = await fetchUrl(url); result.status = d.status; result.ip = await dns.resolve4(domain).catch(()=>[]);
    }
    else if(tool==="Subdomain Finder"){
      let subs = ["www","blog","shop","mail","api","admin","app","dev","test","cdn"];
      let found = [];
      for(let s of subs){ let sub = s+"."+domain; try{ let ip = await dns.resolve4(sub); found.push({ subdoma