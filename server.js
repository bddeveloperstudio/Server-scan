// ============================================
// SignalCraft - CENTRAL HUB SERVER - v7.0
// Owner: Zakir Hussain
// 3 Files: server.js + firewall.js + ai.js
// 4 Dorja + 19 Division + Own AI + Guardian AI
// ============================================
const express = require("express");
const { firewall, blockIP, getBlocked, addLog } = require("./firewall");
const { askOwnAI, trainAI, guardianCheck, getAIKnowledge, scanSite } = require("./ai");
const crypto = require("crypto");
const app = express();
const PORT = process.env.PORT || 10000;

// 4 DORJA - AGER TAI THAKBE!
const OWNER_EMAIL = "jszakir21@gmail.com";
const ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key";
const SECRET_PIN = "7777";
const MASTER_CODE = "OSTAD-7777-SIGNAL";
const JWT_SECRET = "SignalCraft-JWT-Ostad-2026-Super-Secret-7777";

app.use(express.json({limit:"100kb"}));
app.use(express.urlencoded({extended:true, limit:"100kb"}));

// FIREWALL - File 2 theke asbe!
app.use(firewall);

// MEMORY DB - Portable!
let DB = {
  visits:0, toolsUsed:0,
  platforms:[{id:"signalcraft", name:"SignalCraft", url:"https://bddeveloperstudio.github.io/JS-SignalCraft/", key:"SIGNALCRAFT-KEY-7777", status:"connected"}],
  servers:[{id:"central-hub-1", name:"Central Hub", url:"https://js-signalcraft-server.onrender.com", type:"main", status:"connected"}],
  divisions:[],
  features:{ firewall:true, login:true, hub:true, tools:true, pages:true, design:true, logs:true, ownAI:true, guardian:true, users:false, ads:false, orders:false, cache:false, emailNotify:false, posts:false, chat:false, notification:false, video:false, storage:false },
  aiKnowledge:[], logs:[]
};

function checkApiKey(req,res,next){
  let k = req.headers["x-api-key"] || req.query.key || "";
  if(k!==ADMIN_KEY && !DB.platforms.find(p=>p.key===k)) return res.status(401).json({error:"API Key vul!"});
  next();
}
function makeToken(email){
  let h=Buffer.from(JSON.stringify({alg:"HS256"})).toString("base64");
  let p=Buffer.from(JSON.stringify({email, exp:Date.now()+24*60*60*1000, role:"admin"})).toString("base64");
  let s=crypto.createHmac("sha256",JWT_SECRET).update(h+"."+p).digest("hex").substring(0,16);
  return h+"."+p+"."+s;
}

app.get("/",(req,res)=>{ res.json({company:"SignalCraft", owner:"Zakir Hussain", version:"v7.0 BIG", doors:"4 Doors", firewall:"18+ Layers", files:"server.js + firewall.js + ai.js", features:DB.features, platforms:DB.platforms.length, servers:DB.servers.length, divisions:DB.divisions.length, ownAI:"Yes - No External API!", guardian:"Yes - Auto Block!", portable:"Yes - Laptop e cholbe!", status:"Live ✅"}); });

// 4 DORJA LOGIN
app.get("/admin-login",(req,res)=>{
  let {email,key,pin,master}=req.query;
  if(email!==OWNER_EMAIL) return res.json({error:"Dorja 1 Bondho! Gmail vul!"});
  if(key!==ADMIN_KEY) return res.json({error:"Dorja 2 Bondho! Key vul!"});
  if(pin!==SECRET_PIN) return res.json({error:"Dorja 3 Bondho! PIN vul!"});
  if(master!==MASTER_CODE) return res.json({error:"Dorja 4 Bondho! Master vul!"});
  addLog("ADMIN LOGIN SUCCESS - "+email);
  res.json({success:true, message:"4 Dorja Khulse! Welcome Ostad!", token:makeToken(email)});
});

// PLATFORM CONNECT
app.post("/api/platform-add", checkApiKey, (req,res)=>{
  let {id,name,url,type}=req.body;
  if(!id||!name) return res.json({error:"ID + Name lagbe!"});
  if(DB.platforms.find(p=>p.id===id)) return res.json({error:"Ei Platform age ache!"});
  let key=(id||"").toUpperCase()+"-"+crypto.randomBytes(3).toString("hex").toUpperCase()+"-SECRET";
  DB.platforms.push({id,name,url:url||"",type:type||"website",key,status:"connected",created:new Date().toISOString()});
  res.json({success:true, message:"Platform Connected!", key});
});
app.get("/api/platforms",(req,res)=>{ res.json({platforms:DB.platforms}); });

// SERVER CONNECT
app.post("/api/server-add", checkApiKey, (req,res)=>{
  let {id,name,url,type}=req.body;
  if(!id||!url) return res.json({error:"ID + URL lagbe!"});
  DB.servers.push({id,name:name||id,url,type:type||"extra",status:"connected",created:new Date().toISOString()});
  res.json({success:true, message:"Server Connected!"});
});
app.get("/api/servers",(req,res)=>{ res.json({servers:DB.servers}); });

// DIVISION BUILDER - Admin nije banabe!
app.post("/api/division-add", checkApiKey, (req,res)=>{
  let {id,name,icon,type,desc}=req.body;
  if(!id||!name) return res.json({error:"ID + Name lagbe!"});
  DB.divisions.push({id,name,icon:icon||"📁",type:type||"tools",desc:desc||"",enabled:true,items:[],created:new Date().toISOString()});
  DB.features[id]=true;
  res.json({success:true, message:"Division Banano Hoise!"});
});
app.get("/api/divisions",(req,res)=>{ res.json({divisions:DB.divisions}); });
app.post("/api/division-toggle", checkApiKey, (req,res)=>{
  let {id,enabled}=req.body; let d=DB.divisions.find(x=>x.id===id); if(d) d.enabled=!!enabled; DB.features[id]=!!enabled;
  res.json({success:true});
});

// FEATURES ON/OFF
app.get("/api/features",(req,res)=>{ res.json({features:DB.features}); });
app.post("/api/feature-toggle", checkApiKey, (req,res)=>{ let {feature,enabled}=req.body; DB.features[feature]=!!enabled; res.json({success:true, features:DB.features}); });

// OWN AI + GUARDIAN AI - File 3 theke!
app.post("/api/ai-ask",(req,res)=>{ let q=(req.body||{}).question||""; let ans=askOwnAI(q, DB.aiKnowledge); res.json({answer:ans, source:"My Own AI - No External API!"}); });
app.post("/api/ai-train", checkApiKey, (req,res)=>{ let {question,answer}=req.body; if(!question||!answer) return res.json({error:"Question + Answer lagbe!"}); DB.aiKnowledge.push({q:question,a:answer}); res.json({success:true, message:"AI Shikhe Felse!"}); });
app.get("/api/ai-knowledge",(req,res)=>{ res.json({base:getAIKnowledge(), custom:DB.aiKnowledge}); });

// SCAN - Ethical Hacker AI
app.post("/api/scan",(req,res)=>{ let {url}=req.body||{}; let r=scanSite(url||""); DB.toolsUsed++; res.json(r); });

// STATS / BACKUP / LOGS / GUARDIAN REPORT
app.get("/api/stats",(req,res)=>{ DB.visits++; res.json({visits:DB.visits, toolsUsed:DB.toolsUsed, platforms:DB.platforms.length, servers:DB.servers.length, divisions:DB.divisions.length, blockedIPs:getBlocked().length, aiKnowledge:DB.aiKnowledge.length}); });
app.get("/api/backup", checkApiKey, (req,res)=>{ res.json({backup:DB, time:new Date().toISOString()}); });
app.get("/api/logs", checkApiKey, (req,res)=>{ res.json({logs:DB.logs.slice(0,100)}); });
app.get("/api/guardian-report", checkApiKey, (req,res)=>{ res.json(guardianCheck()); });

// GUARDIAN - Proti 1 min por por nije nije check korbe!
setInterval(()=>{ let r=guardianCheck(); if(r.attacksBlocked>0) console.log("Guardian AI: "+r.attacksBlocked+" Attack Block korlam!"); }, 60*1000);

app.use((req,res)=>{ res.status(404).json({error:"Rasta nai! 404!"}); });
app.listen(PORT, ()=>{ console.log("SignalCraft Central Hub v7.0 Live on "+PORT+" - 4 Doors + 18 Layers + Own AI + Guardian AI!"); });