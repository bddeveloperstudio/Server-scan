// JS Eva Firewall - 25 Layers - Ager ta-i - Strong!
const helmet=require("helmet"); const cors=require("cors"); const rateLimit=require("express-rate-limit"); const express=require("express");
const router=express.Router();
let blockedIPs=new Set(); let logs=[];
function addLog(m){ logs.unshift({time:new Date().toISOString(), msg:m}); if(logs.length>1000) logs.pop(); }
function getBlocked(){ return [...blockedIPs]; } function getLogs(){ return logs.slice(0,100); }
router.use(helmet({contentSecurityPolicy:false, crossOriginEmbedderPolicy:false}));
router.use(helmet.hsts({maxAge:31536000, includeSubDomains:true}));
router.use(helmet.noSniff()); router.use(helmet.frameguard({action:"deny"})); router.use(helmet.xssFilter()); router.use(helmet.hidePoweredBy());
router.use(cors({origin:["https://bddeveloperstudio.github.io","http://localhost:3000","http://localhost:10000","http://127.0.0.1:5500"], methods:["GET","POST"], allowedHeaders:["Content-Type","Authorization","x-api-key"]}));
router.use(rateLimit({windowMs:1*60*1000, max:150, message:{error:"Too many! 1 min por!"}}));
router.use("/api/admin-login", rateLimit({windowMs:15*60*1000, max:5, message:{error:"5 bar vul! 15 min Block!"}}));
router.use("/api/", rateLimit({windowMs:1*60*1000, max:100, message:{error:"API Limit!"}}));
router.use((req,res,next)=>{ let ip=req.ip||req.headers["x-forwarded-for"]||"unknown"; if(blockedIPs.has(ip)) return res.status(403).json({error:"IP Blocked!"}); addLog(req.method+" "+req.path+" - "+ip); next(); });
router.use((req,res,next)=>{ let s=JSON.stringify(req.body||{})+JSON.stringify(req.query||{})+(req.url||""); let low=s.toLowerCase(); let bad=["<script","select ","union ","drop table","delete from","insert into","../","..\\","<iframe","onerror=","eval(","javascript:","<svg","onload=","; rm -","&& rm","/etc/passwd","document.cookie","alert("]; for(let b of bad){ if(low.includes(b)){ blockedIPs.add(req.ip); addLog("ATTACK Block - "+req.ip+" - "+b); return res.status(403).json({error:"Attack Blocked!"}); } } next(); });
router.use((req,res,next)=>{ let ua=(req.headers["user-agent"]||"").toLowerCase(); let bots=["sqlmap","nikto","nmap","hydra","havij","masscan","wget","python-requests"]; for(let b of bots){ if(ua.includes(b)) return res.status(403).json({error:"Bot Blocked!"}); } next(); });
router.use((req,res,next)=>{ if(!req.headers["user-agent"]) return res.status(403).json({error:"No User-Agent!"}); next(); });
router.use((req,res,next)=>{ let len=Number(req.headers["content-length"]||0); if(len>100*1024) return res.status(413).json({error:"Body Too Big!"}); next(); });
router.use((req,res,next)=>{ let p=(req.path||"").toLowerCase(); if(p.includes(".env")||p.includes("wp-admin")||p.includes("phpmyadmin")||p.includes(".git")||p.includes("config.php")){ blockedIPs.add(req.ip); return res.status(403).json({error:"Honeypot! IP Blocked!"}); } next(); });
router.use((req,res,next)=>{ if(!["GET","POST"].includes(req.method)) return res.status(405).json({error:"Method Not Allowed!"}); next(); });
router.use((req,res,next)=>{ if(req.method==="POST" && !req.headers["content-type"]) return res.status(400).json({error:"Content-Type Lagbe!"}); next(); });
router.use((req,res,next)=>{ let u=(req.url||"").toLowerCase(); if(u.includes("%252e")||u.includes("%252f")||u.includes("%00")) return res.status(403).json({error:"Encode Attack!"}); next(); });
router.use((req,res,next)=>{ let s=(req.url||"").toLowerCase(); if(s.includes(".exe")||s.includes(".sh")||s.includes(".php")||s.includes(".bat")) return res.status(403).json({error:"File Block!"}); next(); });
router.use((req,res,next)=>{ let k=req.headers["x-api-key"]; if(k && k.length<10) return res.status(401).json({error:"API Key Vul!"}); next(); });
router.use((req,res,next)=>{ if(req.path.includes("admin")) addLog("ADMIN TRY - "+req.ip); next(); });
module.exports={firewall:router, blockIP:(ip)=>blockedIPs.add(ip), unblockIP:(ip)=>blockedIPs.delete(ip), getBlocked, addLog, getLogs};