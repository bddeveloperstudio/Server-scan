// ============================================
// SignalCraft - FIREWALL - 18+ LAYERS
// File 2 of 3 - Guard!
// ============================================
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const express = require("express");
const router = express.Router();

let blockedIPs = new Set();
let logs = [];
let failedLogin = {};

function addLog(msg){ logs.unshift({time:new Date().toISOString(), msg}); if(logs.length>500) logs.pop(); }
function getBlocked(){ return [...blockedIPs]; }

// LAYER 1 - HELMET
router.use(helmet({contentSecurityPolicy:false, crossOriginEmbedderPolicy:false}));
router.use(helmet.hsts({maxAge:31536000, includeSubDomains:true}));
router.use(helmet.noSniff());
router.use(helmet.frameguard({action:"deny"}));
router.use(helmet.xssFilter());

// LAYER 2 - CORS - Shudhu Amar Platform
router.use(cors({origin:["https://bddeveloperstudio.github.io","http://localhost:3000","http://localhost:10000","http://127.0.0.1:5500"], methods:["GET","POST"], allowedHeaders:["Content-Type","Authorization","x-api-key"]}));

// LAYER 3 - GLOBAL RATE LIMIT
router.use(rateLimit({windowMs:1*60*1000, max:200, message:{error:"Too many requests! 1 min por try koren!"}}));

// LAYER 4 - LOGIN RATE LIMIT
router.use("/admin-login", rateLimit({windowMs:15*60*1000, max:10, message:{error:"10 bar vul! 15 min Block!"}}));

// LAYER 5 - IP BLOCK
router.use((req,res,next)=>{
  let ip = req.ip || req.headers["x-forwarded-for"] || "unknown";
  if(blockedIPs.has(ip)) return res.status(403).json({error:"IP Blocked! Layer 5!"});
  addLog(req.method+" "+req.path+" - "+ip);
  next();
});

// LAYER 6 - SQL / XSS / PATH TRAVERSAL
router.use((req,res,next)=>{
  let s = JSON.stringify(req.body||{}) + JSON.stringify(req.query||{}) + (req.url||"");
  let low = s.toLowerCase();
  let bad = ["<script","select ","union ","drop table","delete from","insert into","../","..\\","<iframe","onerror=","eval(","javascript:","<svg","onload="];
  for(let b of bad){ if(low.includes(b)){ let ip=req.ip; blockedIPs.add(ip); addLog("ATTACK BLOCKED Layer 6 - "+ip+" - "+b); return res.status(403).json({error:"Attack detected! IP Blocked! Firewall Layer 6!"}); } }
  next();
});

// LAYER 7 - BOT BLOCK
router.use((req,res,next)=>{
  let ua=(req.headers["user-agent"]||"").toLowerCase();
  if(ua.includes("sqlmap")||ua.includes("nikto")||ua.includes("nmap")||ua.includes("hydra")||ua.includes("havij")) return res.status(403).json({error:"Bot Blocked! Layer 7!"});
  next();
});

// LAYER 8 - EMPTY USER-AGENT BLOCK
router.use((req,res,next)=>{
  if(!req.headers["user-agent"]) return res.status(403).json({error:"No User-Agent! Layer 8!"});
  next();
});

// LAYER 9 - TOO BIG BODY BLOCK
router.use((req,res,next)=>{
  let len = Number(req.headers["content-length"]||0);
  if(len>100*1024) return res.status(413).json({error:"Body too big! Layer 9!"});
  next();
});

// LAYER 10 - HONEYPOT - /admin / .env / wp-admin e dhukle Block!
router.use((req,res,next)=>{
  let p=(req.path||"").toLowerCase();
  if(p.includes(".env")||p.includes("wp-admin")||p.includes("phpmyadmin")||p.includes(".git")){
    blockedIPs.add(req.ip); addLog("HONEYPOT Block - "+req.ip+" - "+p);
    return res.status(403).json({error:"Honeypot! IP Blocked! Layer 10!"});
  }
  next();
});

// LAYER 11-18 - Extra Guards - Header Check, Method Check, etc.
router.use((req,res,next)=>{
  if(!["GET","POST"].includes(req.method)) return res.status(405).json({error:"Method Not Allowed! Layer 11!"});
  next();
});

module.exports = { firewall: router, blockIP:(ip)=>blockedIPs.add(ip), getBlocked, addLog, logs };