// JS SignalCraft - Server - server.js
// Company: JS SignalCraft | Product: JS Eva
// Order: 1. Server -> 2. Server Admin -> 3. AI -> 4. AI Admin

const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// ===== Import - AI + Firewall =====
const Eva = require("./Eva");
const Firewall = require("./firewall");

// ===== Admin Settings - Server Admin Panel theke bodlano jabe! =====
let adminSettings = {
  paidPriceMonthly: 499,
  apiPriceMonthly: 999,
  freeLimitPerDay: 6,
  paymentBkash: "01XXXXXXXXX",
  paymentNagad: "01XXXXXXXXX",
  paymentBankName: "Dutch Bangla Bank",
  paymentBankAccount: "1234567890",
  paymentBankHolder: "Zakir Hussain",
  musicOn: true,
  voiceOn: true,
  videoOn: true,
  adminEmail: "jszakir21@gmail.com",
  adminPass: "JsEva1234",
  // AI Design - AI Admin Panel theke bodlano jabe! - Pore!
  aiDesign: {
    bgColor: "#000000",
    textColor: "#ffffff",
    buttonColor: "#00ff88",
    buttonText: "#000000",
    askBoxColor: "#1e1e1e",
    topBar: "JS Eva",
    greeting: "Hello, Md!",
    chatBtn: "AI Voice",
    taskBtn: "Anime Video"
  }
};

// ===== Data Store - Memory =====
let users = [];
let payments = [];
let logs = [];
let blockedIps = [];
let loginAttempts = {};

function addLog(msg, ip){
  logs.push({ time: new Date().toISOString(), msg, ip: ip||"" });
  if(logs.length > 500) logs = logs.slice(-500);
}

// ===== Firewall - Server Admin Panel theke Block/Unblock! =====
app.use((req,res,next)=>{
  const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  req.ipAddr = ip;
  if(blockedIps.includes(ip)){
    addLog("Blocked IP try: "+ip, ip);
    return res.status(403).json({ success:false, error:"IP Blocked by JS SignalCraft Admin" });
  }
  // Spam Block - 1 min e 30 tar beshi request hole block!
  if(!loginAttempts[ip]) loginAttempts[ip] = { count:0, time: Date.now() };
  if(Date.now() - loginAttempts[ip].time > 60000){ loginAttempts[ip] = { count:0, time: Date.now() }; }
  loginAttempts[ip].count++;
  if(loginAttempts[ip].count > 60){
    if(!blockedIps.includes(ip)) blockedIps.push(ip);
    addLog("Auto Block Spam IP: "+ip, ip);
    return res.status(429).json({ success:false, error:"Too many requests - IP Blocked" });
  }
  // Firewall.js check!
  if(Firewall && Firewall.check){
    const check = Firewall.check(req.body, req.url);
    if(!check.ok){
      addLog("Firewall Block: "+check.reason, ip);
      return res.status(400).json({ success:false, error: check.reason });
    }
  }
  next();
});

// ===== 1. Health Check =====
app.get("/", (req,res)=>{
  res.json({ success:true, company:"JS SignalCraft", product:"JS Eva", status:"Server Cholteche!", time: new Date().toISOString() });
});

// ===== 2. Login / Signup =====
app.post("/api/login", (req,res)=>{
  const { email } = req.body || {};
  if(!email) return res.json({ success:false, error:"Gmail lagbe!" });
  let u = users.find(x=>x.email===email);
  if(!u){
    u = { email, isPaid:false, freeUsed:0, lastDate: new Date().toDateString(), created: new Date().toISOString(), chats:[] };
    users.push(u);
  }
  addLog("Login: "+email, req.ipAddr);
  res.json({ success:true, user:u });
});

// ===== 3. Admin Settings - Public - Website e dam dekhabe! =====
app.get("/api/admin-settings", (req,res)=>{
  res.json({ success:true, settings: adminSettings });
});

// ===== 4. AI Design - Website e Design anbe - AI Admin theke Change! =====
app.get("/api/ai-design", (req,res)=>{
  res.json({ success:true, design: adminSettings.aiDesign });
});

// ===== 5. Chats List =====
app.get("/api/chats", (req,res)=>{
  const { email } = req.query;
  const chats = Eva.getChats(email || "guest");
  res.json({ success:true, chats });
});

// ===== 6. Free Limit Check =====
function checkFree(email){
  let u = users.find(x=>x.email===email);
  if(!u) return { ok:true };
  if(u.isPaid) return { ok:true };
  const today = new Date().toDateString();
  if(u.lastDate !== today){ u.lastDate = today; u.freeUsed = 0; }
  if(u.freeUsed >= adminSettings.freeLimitPerDay){
    return { ok:false, error:"Diner Free Limit Ses! Paid nen - "+adminSettings.paidPriceMonthly+" Taka / Month - bKash: "+adminSettings.paymentBkash };
  }
  u.freeUsed++;
  return { ok:true };
}

// ===== 7. Eva Ask - Sob Kothar Uttor! =====
app.post("/api/eva-ask", (req,res)=>{
  const { email, question, history } = req.body || {};
  if(!email || !question) return res.json({ success:false, error:"Gmail + Proshno lagbe!" });
  const f = checkFree(email);
  if(!f.ok) return res.json({ success:false, error: f.error });
  const ans = Eva.askEva(question, history);
  addLog("Eva Ask: "+email+" - "+question.slice(0,50), req.ipAddr);
  res.json(ans);
});

// ===== 8. Music - Gazal Style =====
app.post("/api/music", (req,res)=>{
  const { email, prompt } = req.body || {};
  if(!adminSettings.musicOn) return res.json({ success:false, error:"Music ekhon OFF - Admin theke ON koren!" });
  const f = checkFree(email);
  if(!f.ok) return res.json({ success:false, error: f.error });
  const m = Eva.makeMusic(prompt);
  addLog("Music: "+email+" - "+prompt, req.ipAddr);
  res.json(m);
});

// ===== 9. Voice - AI Voice - Nijer Gan er Sure! =====
app.post("/api/voice", (req,res)=>{
  const { email } = req.body || {};
  if(!adminSettings.voiceOn) return res.json({ success:false, error:"Voice ekhon OFF!" });
  const f = checkFree(email);
  if(!f.ok) return res.json({ success:false, error: f.error });
  const v = Eva.cloneVoice(req.body || {});
  if(!v.success) return res.json(v);
  addLog("Voice: "+email, req.ipAddr);
  res.json(v);
});

// ===== 10. Video - Anime Video - Script Moto! =====
app.post("/api/video", (req,res)=>{
  const { email, prompt } = req.body || {};
  if(!adminSettings.videoOn) return res.json({ success:false, error:"Video ekhon OFF!" });
  const f = checkFree(email);
  if(!f.ok) return res.json({ success:false, error: f.error });
  const v = Eva.makeVideo(prompt);
  if(!v.success) return res.json(v);
  addLog("Video: "+email+" - "+prompt?.slice(0,50), req.ipAddr);
  res.json(v);
});

// ===== 11. Payment Request - bKash / Nagad / Bank =====
app.post("/api/payment-request", (req,res)=>{
  const { email, method, trxId, senderNumber } = req.body || {};
  if(!email || !trxId) return res.json({ success:false, error:"Gmail + TrxID lagbe!" });
  payments.push({ id:"pay_"+Date.now(), email, method:method||"bkash", trxId, senderNumber, status:"pending", time: new Date().toISOString() });
  addLog("Payment Request: "+email+" - "+trxId, req.ipAddr);
  res.json({ success:true, message:"Payment Request Gese! Admin Approve korle Paid hoye jaben!" });
});

// ===== 12. Server Admin - Login =====
app.post("/api/admin-login", (req,res)=>{
  const { email, pass } = req.body || {};
  if(email===adminSettings.adminEmail && pass===adminSettings.adminPass){
    addLog("Admin Login Success: "+email, req.ipAddr);
    return res.json({ success:true, token:"JS-SignalCraft-Admin-Token" });
  }
  addLog("Admin Login Fail: "+email, req.ipAddr);
  res.json({ success:false, error:"Gmail / Password vul!" });
});

// ===== 13. Server Admin - Settings Save =====
app.post("/api/admin-save-settings", (req,res)=>{
  const { token, settings } = req.body || {};
  if(token!=="JS-SignalCraft-Admin-Token") return res.json({ success:false, error:"Admin Token lagbe!" });
  adminSettings = { ...adminSettings, ...settings };
  addLog("Admin Settings Save", req.ipAddr);
  res.json({ success:true, settings: adminSettings });
});

// ===== 14. Server Admin - Change Password =====
app.post("/api/admin-change-pass", (req,res)=>{
  const { token, oldPass, newPass } = req.body || {};
  if(token!=="JS-SignalCraft-Admin-Token") return res.json({ success:false, error:"Token lagbe!" });
  if(oldPass!==adminSettings.adminPass) return res.json({ success:false, error:"Purano Password vul!" });
  if(!newPass || newPass.length<8) return res.json({ success:false, error:"Notun Password 8+ hote hobe!" });
  adminSettings.adminPass = newPass;
  addLog("Admin Password Change", req.ipAddr);
  res.json({ success:true, message:"Password Bodlano Hoise!" });
});

// ===== 15. Server Admin - Data - Users + Payments + Logs =====
app.post("/api/admin-data", (req,res)=>{
  const { token } = req.body || {};
  if(token!=="JS-SignalCraft-Admin-Token") return res.json({ success:false, error:"Token lagbe!" });
  res.json({ success:true, users, payments, logs, blockedIps, settings: adminSettings });
});

// ===== 16. Server Admin - Payment Approve / Reject =====
app.post("/api/admin-payment-action", (req,res)=>{
  const { token, payId, action } = req.body || {};
  if(token!=="JS-SignalCraft-Admin-Token") return res.json({ success:false, error:"Token lagbe!" });
  let p = payments.find(x=>x.id===payId);
  if(!p) return res.json({ success:false, error:"Payment pai nai!" });
  p.status = action==="approve" ? "approved" : "rejected";
  if(action==="approve"){
    let u = users.find(x=>x.email===p.email);
    if(u) u.isPaid = true;
  }
  addLog("Payment "+action+": "+payId, req.ipAddr);
  res.json({ success:true, message:"Payment "+action+" hoise!" });
});

// ===== 17. Server Admin - IP Block / Unblock =====
app.post("/api/admin-block-ip", (req,res)=>{
  const { token, ip, action } = req.body || {};
  if(token!=="JS-SignalCraft-Admin-Token") return res.json({ success:false, error:"Token lagbe!" });
  if(action==="block"){ if(!blockedIps.includes(ip)) blockedIps.push(ip); }
  else { blockedIps = blockedIps.filter(x=>x!==ip); }
  addLog("IP "+action+": "+ip, req.ipAddr);
  res.json({ success:true, blockedIps });
});

// ===== Start Server =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>{ console.log("JS SignalCraft Server Cholteche - Port: "+PORT); });