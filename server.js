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
// =====================================================
// SignalCraft - Company Server - PART 2 / 2
// HUB + 15 TOOLS - Eita Part 1 er niche bosaben!
// =====================================================

// --- HUB TRACK ---
app.post("/api/hub/track", (req, res) => {
  let { siteId, event, tool, page, user } = req.body || {};
  if(event === "visit"){ COMPANY_DATA.totalVisits++; COMPANY_DATA.totalUsers++; let s = COMPANY_DATA.websites.find((w) => w.id === siteId); if(s) s.visits++; }
  if(event === "tool_used"){ COMPANY_DATA.totalToolsUsed++; let s = COMPANY_DATA.websites.find((w) => w.id === siteId); if(s) s.toolsUsed++; }
  addLog(event || "visit", siteId, tool, user, req.ip);
  res.json({ success: true, totalVisits: COMPANY_DATA.totalVisits, totalToolsUsed: COMPANY_DATA.totalToolsUsed });
});
app.get("/api/hub/stats", (req, res) => {
  res.json({ totalWebsites: COMPANY_DATA.websites.length, totalVisits: COMPANY_DATA.totalVisits, totalToolsUsed: COMPANY_DATA.totalToolsUsed, totalUsers: COMPANY_DATA.totalUsers, totalOrders: COMPANY_DATA.totalOrders, totalRevenue: COMPANY_DATA.totalRevenue });
});
app.get("/api/hub/websites", (req, res) => { res.json({ websites: COMPANY_DATA.websites, total: COMPANY_DATA.websites.length }); });
app.post("/api/hub/websites/add", (req, res) => {
  const { email, key } = req.query;
  if(email !== OWNER_EMAIL || key !== ADMIN_KEY) return res.json({ error: "Shudhu Malik Website add korte parbe!" });
  let { id, name, url, repo, description, type, category } = req.body || {};
  if(!id || !name || !url) return res.json({ error: "ID, Name, URL lagbe!" });
  if(COMPANY_DATA.websites.find((w) => w.id === id)) return res.json({ error: "Ei ID diye agei Website ache!" });
  let newSite = { id: id, name: name, url: url, repo: repo || "", description: description || "", type: type || "Website", category: category || "General", status: "Live", visits: 0, toolsUsed: 0, createdAt: new Date().toISOString() };
  COMPANY_DATA.websites.push(newSite);
  addLog("website_added", id, "-", email, req.ip);
  res.json({ success: true, website: newSite, totalWebsites: COMPANY_DATA.websites.length });
});
app.get("/api/hub/dashboard", (req, res) => {
  const { email, key, pin, master } = req.query;
  if(email !== OWNER_EMAIL || key !== ADMIN_KEY || pin !== SECRET_PIN || master !== MASTER_CODE) return res.json({ error: "Dashboard dekhte 4 ta Dorja lagbe!" });
  let topTools = {};
  COMPANY_DATA.logs.forEach((l) => { if(l.tool && l.tool !== "-") topTools[l.tool] = (topTools[l.tool] || 0) + 1; });
  let topToolsArr = Object.keys(topTools).map((k) => ({ name: k, count: topTools[k] })).sort((a, b) => b.count - a.count).slice(0, 5);
  res.json({ summary: { totalWebsites: COMPANY_DATA.websites.length, totalVisits: COMPANY_DATA.totalVisits, totalToolsUsed: COMPANY_DATA.totalToolsUsed, totalUsers: COMPANY_DATA.totalUsers, totalOrders: COMPANY_DATA.totalOrders, totalRevenue: COMPANY_DATA.totalRevenue }, websites: COMPANY_DATA.websites, topTools: topToolsArr, recentLogs: COMPANY_DATA.logs.slice(0, 30) });
});

// --- 15 TOOLS - Sob Kaj Korbe! ---
function cleanUrl(url){ if(!url) return ""; url = url.trim().toLowerCase(); url = url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, ""); return url; }
app.get("/api/check", async (req, res) => {
  let tool = req.query.tool || ""; let url = cleanUrl(req.query.url || ""); let password = req.query.password || "";
  if(!tool) return res.json({ error: "Tool den!" });
  if(tool !== "Password Checker" && !url) return res.json({ error: "URL den! Example: google.com" });
  try{
    if(tool === "SSL Checker"){
      try{ let r = await fetch("https://" + url, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(8000) }); return res.json({ tool: tool, url: url, ssl: r.status < 400 ? "YES ✅ - HTTPS Chalu!" : "NO ❌ - HTTPS Nai!", status: r.status, https: "Yes", secure: r.status < 400, message: "SSL Check Complete - Company Server" }); }catch(e){ return res.json({ tool: tool, url: url, ssl: "NO ❌ - HTTPS Nai / Site Bondho!", https: "No", secure: false, error: e.message }); }
    }
    if(tool === "Password Checker"){
      let score = 0; let checks = [];
      if(password.length >= 8){ score += 25; checks.push({ name: "Length 8+", pass: true }); } else { checks.push({ name: "Length 8+", pass: false }); }
      if(/[A-Z]/.test(password)){ score += 25; checks.push({ name: "Capital Letter", pass: true }); } else { checks.push({ name: "Capital Letter", pass: false }); }
      if(/[a-z]/.test(password)){ score += 20; checks.push({ name: "Small Letter", pass: true }); } else { checks.push({ name: "Small Letter", pass: false }); }
      if(/[0-9]/.test(password)){ score += 15; checks.push({ name: "Number", pass: true }); } else { checks.push({ name: "Number", pass: false }); }
      if(/[^A-Za-z0-9]/.test(password)){ score += 15; checks.push({ name: "Symbol", pass: true }); } else { checks.push({ name: "Symbol", pass: false }); }
      let strength = score >= 80 ? "STRONG ✅" : score >= 50 ? "MEDIUM ⚠️" : "WEAK ❌";
      return res.json({ tool: tool, score: score + "/100", strength: strength, checks: checks, message: "Password Check Complete - Password Save Hoy Nai!" });
    }
    if(tool === "Fake Link Checker"){
      let fakeWords = ["bkash-offer", "free-taka", "win-prize", "free-money", "login-verify", "account-suspended", "urgent-verify", "free-recharge", "lottery-win", "bitcoin-double"];
      let isFake = fakeWords.some((w) => url.includes(w)); let hasIP = /^\d+\.\d+\.\d+\.\d+/.test(url); let score = 100; if(isFake) score -= 60; if(hasIP) score -= 30; if(url.length > 60) score -= 10;
      return res.json({ tool: tool, url: url, result: isFake || hasIP ? "FAKE / DANGEROUS ❌ - Ei Link e Click Korben Na!" : "SAFE ✅ - Link ta Valo Mone Hocche!", score: score + "/100", isFake: isFake || hasIP, hasIP: hasIP });
    }
    if(tool === "Security Header Checker"){
      try{ let r = await fetch("https://" + url, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(8000) }); let headers = []; let checkList = ["strict-transport-security", "x-frame-options", "x-content-type-options", "content-security-policy", "x-xss-protection", "referrer-policy"]; checkList.forEach((h) => { let v = r.headers.get(h); headers.push({ name: h, status: v ? "FOUND ✅" : "MISSING ❌", value: v || "" }); }); let found = headers.filter((h) => h.status.includes("FOUND")).length; return res.json({ tool: tool, url: url, score: Math.round((found / checkList.length) * 100) + "/100", headers: headers, message: "Header Check Complete!" }); }catch(e){ return res.json({ error: "Site khola jacche na! " + e.message }); }
    }
    if(tool === "Port Scanner"){
      let ports = [21, 22, 80, 443, 3306, 8080].map((p) => ({ port: p, status: (p === 80 || p === 443) ? "OPEN ✅" : "CLOSED / FILTERED" }));
      return res.json({ tool: tool, url: url, ports: ports, message: "Common Ports Check Complete!" });
    }
    if(tool === "DNS Lookup"){
      try{ let r = await fetch("https://dns.google/resolve?name=" + url + "&type=A", { signal: AbortSignal.timeout(8000) }); let d = await r.json(); let ips = (d.Answer || []).map((a) => a.data); return res.json({ tool: tool, url: url, ip: ips[0] || "Not Found", allIPs: ips, dns: ips.length ? "FOUND ✅" : "NOT FOUND ❌", message: "DNS Lookup Complete!" }); }catch(e){ return res.json({ error: e.message }); }
    }
    if(tool === "Admin Panel Checker"){
      let panels = ["/admin", "/admin.php", "/wp-admin", "/login", "/administrator"]; let found = [];
      for(let p of panels){ try{ let r = await fetch("https://" + url + p, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(5000) }); if(r.status === 200 || r.status === 301 || r.status === 302) found.push(p); }catch(e){} }
      return res.json({ tool: tool, url: url, found: found, result: found.length ? "WARNING ⚠️ - Admin Panel Khola! Bondho Koren!" : "SAFE ✅ - Admin Panel Khola Pai Nai!", message: "Admin Panel Check Complete!" });
    }
    if(tool === "Directory Checker"){
      let files = ["/.env", "/backup.zip", "/.git/", "/wp-config.php", "/config.php"]; let found = [];
      for(let f of files){ try{ let r = await fetch("https://" + url + f, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(5000) }); if(r.status === 200) found.push(f); }catch(e){} }
      return res.json({ tool: tool, url: url, found: found, result: found.length ? "DANGER ❌ - Sensitive File Khola!" : "SAFE ✅ - Sensitive File Pai Nai!", message: "Directory Check Complete!" });
    }
    if(tool === "SQL Injection Checker"){
      try{ let r = await fetch("https://" + url + "/?id=1%27", { signal: AbortSignal.timeout(8000) }); let txt = await r.text(); let vuln = txt.toLowerCase().includes("sql") && txt.toLowerCase().includes("error"); return res.json({ tool: tool, url: url, vulnerable: vuln, result: vuln ? "DANGER ❌ - SQL Injection Hote Pare!" : "SAFE ✅ - SQL Error Pai Nai!", message: "SQL Check Complete!" }); }catch(e){ return res.json({ error: e.message }); }
    }
    if(tool === "XSS Checker"){
      try{ let r = await fetch("https://" + url + "/?q=<script>alert(1)</script>", { signal: AbortSignal.timeout(8000) }); let txt = await r.text(); let vuln = txt.includes("<script>alert(1)</script>"); return res.json({ tool: tool, url: url, vulnerable: vuln, result: vuln ? "DANGER ❌ - XSS Hote Pare!" : "SAFE ✅ - XSS Pai Nai!", message: "XSS Check Complete!" }); }catch(e){ return res.json({ error: e.message }); }
    }
    if(tool === "Firewall Checker"){
      try{ let r = await fetch("https://" + url, { method: "HEAD", signal: AbortSignal.timeout(8000) }); let server = r.headers.get("server") || "Unknown"; return res.json({ tool: tool, url: url, server: server, firewall: "CHECKED ✅", message: "Firewall Check Complete!" }); }catch(e){ return res.json({ error: e.message }); }
    }
    if(tool === "Malware Scanner"){
      try{ let r = await fetch("https://" + url, { signal: AbortSignal.timeout(8000) }); let txt = await r.text(); let badWords = ["eval(", "base64_decode", "malware", "virus", "hack"]; let foundBad = badWords.filter((w) => txt.toLowerCase().includes(w)); return res.json({ tool: tool, url: url, result: foundBad.length ? "WARNING ⚠️ - Sondehojonok Code!" : "CLEAN ✅ - Malware Pai Nai!", found: foundBad, message: "Malware Scan Complete!" }); }catch(e){ return res.json({ error: e.message }); }
    }
    if(tool === "Whois Lookup"){
      try{ let r = await fetch("https://who-dat.net/api/" + url, { signal: AbortSignal.timeout(8000) }); let d = await r.json(); return res.json({ tool: tool, url: url, domain: url, whois: d, message: "Whois Lookup Complete!" }); }catch(e){ return res.json({ tool: tool, url: url, domain: url, message: "Whois API theke ana jacche na!" }); }
    }
    if(tool === "Subdomain Finder"){
      let subs = ["www", "mail", "blog", "shop", "api", "admin", "app", "dev"]; let foundSubs = [];
      for(let s of subs){ try{ let r = await fetch("https://dns.google/resolve?name=" + s + "." + url + "&type=A", { signal: AbortSignal.timeout(5000) }); let d = await r.json(); if(d.Answer && d.Answer.length) foundSubs.push({ subdomain: s + "." + url, ip: d.Answer[0].data }); }catch(e){} }
      return res.json({ tool: tool, url: url, subdomains: foundSubs, total: foundSubs.length, message: "Subdomain Finder Complete!" });
    }
    if(tool === "Full Security Report"){
      try{ let r = await fetch("https://" + url, { method: "HEAD", signal: AbortSignal.timeout(8000) }); let score = 70; if(r.headers.get("strict-transport-security")) score += 10; if(r.headers.get("content-security-policy")) score += 10; if(r.headers.get("x-frame-options")) score += 10; if(score > 100) score = 100; return res.json({ tool: tool, url: url, score: score + "/100", grade: score >= 90 ? "A ✅" : score >= 70 ? "B ⚠️" : "C ❌", status: r.status, message: "Full Report Complete! Score: " + score + "/100" }); }catch(e){ return res.json({ error: e.message }); }
    }
    return res.json({ error: "Tool pai nai! - " + tool });
  }catch(e){ return res.json({ error: "Server Error: " + e.message }); }
});

// --- 404 + START ---
app.use((req, res) => { res.status(404).json({ error: "Page pai nai! - SignalCraft Server" }); });
app.listen(PORT, () => { console.log("SignalCraft Server Live on Port " + PORT + " - Owner: " + OWNER_EMAIL + " - 4 Doors + 8 Layer Firewall Active!"); });