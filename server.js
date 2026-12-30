const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const hpp = require('hpp');
const { verifyAdminGate } = require('./firebaseAdmin');
const { corsStrict, loginLimiter, fortressFirewall } = require('./firewall');

const app = express();
const PORT = process.env.PORT || 10000;
const DB_FILE = path.join(__dirname, 'data.json');
const DEFAULT_DB = {
  config: {
    siteName: 'JS SignalCraft',
    ownerName: 'Zakir',
    contactEmail: 'mdzakir2007zakir@gmail.com',
    tagline: 'Cybersecurity Tools & Digital Studio',
    logoUrl: '',
    bgColor: '#070b14',
    adsenseHeader: '',
    adsenseFooter: '',
    adsEnabled: false
  },
  tools: [],
  messages: []
};

const loadDB = () => {
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2));
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
};
const saveDB = (db) => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));
app.use(corsStrict);
app.use(express.json({ limit: '64kb' }));
app.use(hpp());
app.use(fortressFirewall);

// একমাত্র লগইন/অ্যাক্সেস দরজা — টোকেন ছাড়া সব API বন্ধ
app.use('/api', loginLimiter, verifyAdminGate);

app.get('/api/session', (req, res) => {
  res.json({ ok: true, admin: req.admin.email });
});

app.get('/api/config', (_, res) => {
  res.json({ ok: true, config: loadDB().config });
});

app.put('/api/config', (req, res) => {
  const db = loadDB();
  const keys = ['siteName', 'ownerName', 'contactEmail', 'tagline', 'logoUrl', 'bgColor', 'adsenseHeader', 'adsenseFooter', 'adsEnabled'];
  keys.forEach(k => { if (req.body && req.body[k] !== undefined) db.config[k] = req.body[k]; });
  saveDB(db);
  res.json({ ok: true, config: db.config });
});

app.get('/api/tools', (_, res) => res.json({ ok: true, tools: loadDB().tools }));

app.post('/api/tools', (req, res) => {
  const { title, description = '', url, active = true } = req.body || {};
  if (!title || !url) return res.status(400).json({ ok: false, error: 'Title & URL required' });
  const db = loadDB();
  const tool = { id: 't-' + Date.now(), title, description, url, active: Boolean(active) };
  db.tools.unshift(tool);
  saveDB(db);
  res.status(201).json({ ok: true, tool });
});

app.delete('/api/tools/:id', (req, res) => {
  const db = loadDB();
  db.tools = db.tools.filter(t => t.id !== req.params.id);
  saveDB(db);
  res.json({ ok: true });
});

app.get('/api/messages', (_, res) => res.json({ ok: true, messages: loadDB().messages }));

app.delete('/api/messages/:id', (req, res) => {
  const db = loadDB();
  db.messages = db.messages.filter(m => m.id !== req.params.id);
  saveDB(db);
  res.json({ ok: true });
});

// বাকি সব অজানা পথ সম্পূর্ণ ব্লক
app.use((_, res) => res.status(404).json({ ok: false, error: 'Locked' }));
app.use((err, _, res, __) => res.status(403).json({ ok: false, error: 'Access denied' }));

app.listen(PORT, () => console.log(`JS SignalCraft locked server on ${PORT}`));