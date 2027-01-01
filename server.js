// JS Eva - Server - FINAL v6 - Full Node.js - No Vul!
const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json({ limit: "100kb" }));

// Firewall - Load
let firewall = (req, res, next) => next();
let getBlocked = () => [];
let getLogs = () => [];
let blockIP = () => {};
let unblockIP = () => {};
try {
  const fw = require("./firewall");
  firewall = fw.firewall;
  getBlocked = fw.getBlocked;
  getLogs = fw.getLogs;
  blockIP = fw.blockIP;
  unblockIP = fw.unblockIP;
  console.log("Firewall Loaded ✅");
} catch (e) {
  console.log("Firewall Load Vul - " + e.message);
}

// Eva - Load - Eva.js - Boro E
let eva = null;
try {
  eva = require("./Eva");
  console.log("Eva.js Loaded ✅");
} catch (e) {
  console.log("Eva.js Load Vul - Backup Eva - " + e.message);
  eva = {
    newChat: (u, t) => ({ id: "chat_" + Date.now(), userId: u, title: t || "New Chat" }),
    getChats: () => [],
    makeMusic: (p) => ({ success: true, type: "music", prompt: p || "Happy" }),
    cloneVoice: () => ({ success: false, error: "Onumoti lagbe!" }),
    makeVideo: (p) => ({ success: true, type: "video", prompt: p || "Anime" }),
    askEva: () => ({ success: true, answer: "Ami JS Eva!" })
  };
}

app.use(firewall);

// 2 Dorja - Gmail + Password
const OWNER_EMAIL = "jszakir21@gmail.com";
let ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Eva-Ostad-2027-Temp#7777";

let ADMIN = {
  freeLimitPerDay: 6,
  paidPriceMonthly: 499,
  apiPriceMonthly: 999,
  paymentBkash: "",
  paymentNagad: "",
  paymentBankName: "",
  paymentBankAccount: "",
  paymentBankHolder: "",
  musicOn: true,
  voiceOn: true,
  videoOn: true
};

let users = {};
let payments = [];

function checkLimit(email) {
  const today = new Date().toISOString().slice(0, 10);
  if (!users[email]) users[email] = { countToday: 0, date: today, isPaid: false };
  if (users[email].date !== today) { users[email].countToday = 0; users[email].date = today; }
  if (users[email].isPaid) return true;
  if (users[email].countToday >= ADMIN.freeLimitPerDay) return false;
  users[email].countToday++;
  return true;
}

app.get("/", (req, res) => {
  res.json({ name: "JS Eva", owner: "Zakir Hussain", firewall: "25 Layers", doors: "2 - Gmail + Password", status: "Live ✅" });
});

app.get("/api/", (req, res) => {
  res.json({ name: "JS Eva", status: "Live ✅" });
});

app.post("/api/admin-login", (req, res) => {
  const { email, password } = req.body || {};
  if (email !== OWNER_EMAIL) return res.json({ error: "Dorja 1 Bondho! Gmail Vul!" });
  if (password !== ADMIN_PASSWORD) return res.json({ error: "Dorja 2 Bondho! Password Vul!" });
  res.json({ success: true, message: "Welcome Ostad!" });
});

app.post("/api/admin-change-password", (req, res) => {
  const { email, oldPassword, newPassword } = req.body || {};
  if (email !== OWNER_EMAIL) return res.json({ error: "Gmail Vul!" });
  if (oldPassword !== ADMIN_PASSWORD) return res.json({ error: "Purano Password Vul!" });
  if (!newPassword || newPassword.length < 8) return res.json({ error: "Notun Password minimum 8 okkhor!" });
  ADMIN_PASSWORD = newPassword;
  res.json({ success: true, message: "Password Bodle Geche!" });
});

app.post("/api/login", (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.json({ error: "Email lagbe!" });
  if (!users[email]) users[email] = { countToday: 0, date: new Date().toISOString().slice(0, 10), isPaid: false };
  res.json({ success: true, email: email, leftToday: ADMIN.freeLimitPerDay - users[email].countToday, isPaid: users[email].isPaid });
});

app.post("/api/music", (req, res) => {
  if (!ADMIN.musicOn) return res.json({ error: "Music Off!" });
  if (!checkLimit(req.body.email)) return res.json({ error: "Ajker 6ta sesh! Kal abar!" });
  res.json(eva.makeMusic(req.body.prompt || "Happy"));
});

app.post("/api/voice", (req, res) => {
  if (!ADMIN.voiceOn) return res.json({ error: "Voice Off!" });
  if (!checkLimit(req.body.email)) return res.json({ error: "Ajker 6ta sesh!" });
  res.json(eva.cloneVoice(req.body || {}));
});

app.post("/api/video", (req, res) => {
  if (!ADMIN.videoOn) return res.json({ error: "Video Off!" });
  if (!checkLimit(req.body.email)) return res.json({ error: "Ajker 6ta sesh!" });
  res.json(eva.makeVideo(req.body.prompt || "Anime Funny"));
});

app.post("/api/eva-ask", (req, res) => {
  if (!checkLimit(req.body.email)) return res.json({ error: "Ajker 6ta sesh!" });
  res.json(eva.askEva(req.body.question || "Hi"));
});

app.post("/api/chat-new", (req, res) => {
  res.json({ chat: eva.newChat(req.body.email, req.body.title) });
});

app.get("/api/chats", (req, res) => {
  res.json({ chats: eva.getChats(req.query.email) });
});

app.post("/api/payment-request", (req, res) => {
  const { email, method, trxId, senderNumber } = req.body || {};
  if (!email || !method || !trxId) return res.json({ error: "Email + Method + TrxID lagbe!" });
  const p = { id: "PAY-" + Date.now(), email: email, method: method, trxId: trxId, amount: ADMIN.paidPriceMonthly, senderNumber: senderNumber || "", status: "pending", time: new Date().toISOString() };
  payments.push(p);
  res.json({ success: true, message: "Payment Request Geche! Admin Approve korle Paid!", payment: p });
});

app.get("/api/payments", (req, res) => {
  res.json({ payments: payments });
});

app.post("/api/payment-approve", (req, res) => {
  const p = payments.find(x => x.id === req.body.payId);
  if (!p) return res.json({ error: "Payment Pai Nai!" });
  p.status = "approved";
  if (!users[p.email]) users[p.email] = { countToday: 0, date: new Date().toISOString().slice(0, 10), isPaid: false };
  users[p.email].isPaid = true;
  res.json({ success: true, message: "Paid Active! Unlimited!", payment: p });
});

app.post("/api/payment-reject", (req, res) => {
  const p = payments.find(x => x.id === req.body.payId);
  if (p) p.status = "rejected";
  res.json({ success: true, payment: p });
});

app.get("/api/admin-settings", (req, res) => {
  res.json({ settings: ADMIN });
});

app.post("/api/admin-settings", (req, res) => {
  Object.assign(ADMIN, req.body || {});
  res.json({ success: true, settings: ADMIN });
});

app.get("/api/admin-logs", (req, res) => {
  res.json({ logs: getLogs(), blocked: getBlocked(), users: users, payments: payments });
});

app.post("/api/admin-block-ip", (req, res) => {
  blockIP(req.body.ip);
  res.json({ success: true, blocked: getBlocked() });
});

app.post("/api/admin-unblock-ip", (req, res) => {
  unblockIP(req.body.ip);
  res.json({ success: true, blocked: getBlocked() });
});

app.use((req, res) => {
  res.status(404).json({ error: "Rasta nai! 404!" });
});

app.listen(PORT, () => {
  console.log("JS Eva Server FINAL v6 - Live on " + PORT);
});