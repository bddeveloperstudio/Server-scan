// ============================================================================
// SignalCraft CENTRAL HUB - Sob Website er Sob Tottho Ekhane Asbe!
// ============================================================================
// Kaj:
//  - Sob website er list deya
//  - Notun website jog kora - Shudhu Malik
//  - Sob website theke data neya - /track
//  - Company Dashboard - Sob tottho ek jaygay
// ============================================================================

const express = require("express");
const router = express.Router();
const { websites } = require("../config/websites");
const { OWNER_EMAIL } = require("../config/owner");

// Company er sob data - Ekhane joma hobe!
let companyData = {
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

// Helper - Log joma rakha
function addLog(log){
  companyData.logs.unshift({ ...log, time: new Date().toISOString() });
  if(companyData.logs.length > 1000) companyData.logs.pop();
}

// ============================================================================
// 1. SOB WEBSITE ER LIST - Sobai dekhte parbe
// ============================================================================
router.get("/websites", (req,res)=>{
  res.json({
    company: "SignalCraft",
    owner: OWNER_EMAIL,
    total: websites.length,
    message: "Sob website er list - Company er sob property ekhane!",
    websites: websites.map(w=>({
      id: w.id,
      name: w.name,
      url: w.url,
      type: w.type,
      category: w.category,
      status: w.status,
      description: w.description,
      features: w.features || []
    }))
  });
});

// ============================================================================
// 2. EKTA WEBSITE ER DETAILS
// ============================================================================
router.get("/websites/:id", (req,res)=>{
  let w = websites.find(x=>x.id===req.params.id);
  if(!w) return res.status(404).json({ error:"Website pai nai! id vul? List dekhte /api/hub/websites e jan!" });
  let stats = companyData.siteStats[w.id] || { visits:0, toolsUsed:0, users:0 };
  res.json({ ...w, stats, note:"Ei website er sob tottho!" });
});

// ============================================================================
// 3. NOTUN WEBSITE JOG KORA - Shudhu Malik! Door diye asbe!
// ============================================================================
router.post("/websites/add", (req,res)=>{
  let { id, name, repo, url, type, category, description } = req.body;
  if(!id || !name || !url){
    return res.status(400).json({ error:"id, name, url - 3 tai lagbe Ostad!", example:{ id:"shop", name:"SignalCraft Shop", url:"https://..." } });
  }
  if(websites.find(x=>x.id===id)){
    return res.json({ error:"Ei id agei ache! Onno id den! Jemon: shop2, blog2" });
  }
  let nw = {
    id, name,
    repo: repo || "",
    repoUrl: repo ? "https://github.com/bddeveloperstudio/"+repo : "",
    url, type: type || "Website", category: category || "General",
    description: description || "SignalCraft er notun website",
    status: "Live ✅",
    owner: OWNER_EMAIL,
    createdAt: new Date().toISOString(),
    features: [],
    visits: 0,
    lastActive: new Date().toISOString()
  };
  websites.push(nw);
  addLog({ siteId:id, event:"website_added", message:"Notun website jog hoise: "+name, user: OWNER_EMAIL });
  res.json({
    success: true,
    message: "✅ Notun website jog hoye gese! Company Server e connected!",
    website: nw,
    total: websites.length,
    nextStep: "Ekhon oi notun website er script.js e 5 line er Company Code bosay den!"
  });
});

// ============================================================================
// 4. TRACK - SOB WEBSITE THEKE DATA EKHANE ASBE! - EITAI ASOL HUB!
// ============================================================================
router.post("/track", (req,res)=>{
  let { siteId, event, user, page, tool, product, amount } = req.body;
  if(!siteId) return res.status(400).json({ error:"siteId lagbe! Kon website theke asche?" });

  let site = websites.find(x=>x.id===siteId);
  if(!site){
    return res.json({ error:"Ei siteId Company te nai! Age /api/hub/websites/add diye jog koren! siteId: "+siteId });
  }

  // Stats barano
  companyData.totalVisits++;
  if(!companyData.siteStats[siteId]) companyData.siteStats[siteId] = { visits:0, toolsUsed:0, users:0, orders:0, revenue:0 };
  companyData.siteStats[siteId].visits++;
  site.visits = (site.visits||0)+1;
  site.lastActive = new Date().toISOString();

  if(event==="tool_used"){
    companyData.totalToolsUsed++;
    companyData.siteStats[siteId].toolsUsed++;
    companyData.toolsStats[tool] = (companyData.toolsStats[tool]||0)+1;
  }
  if(event==="new_user"){
    companyData.totalUsers++;
    companyData.siteStats[siteId].users++;
    if(user && !companyData.users.find(u=>u.email===user)){
      companyData.users.push({ email:user, siteId, joinedAt:new Date().toISOString() });
    }
  }
  if(event==="order"){
    companyData.totalOrders++;
    companyData.siteStats[siteId].orders++;
    if(amount){ companyData.totalRevenue += Number(amount)||0; companyData.siteStats[siteId].revenue += Number(amount)||0; }
  }

  addLog({ siteId, event:event||"visit", user:user||"Guest", page:page||"", tool:tool||"", product:product||"", amount:amount||0, ip:req.ip });

  res.json({ success:true, message:"✅ Data Company Server e asche! Site: "+siteId+" - Event: "+event });
});

// ============================================================================
// 5. COMPANY DASHBOARD - SOB SITE ER SOB TOTTHO EK JAYGAY! - Shudhu Malik!
// ============================================================================
router.get("/dashboard", (req,res)=>{
  // Top tools ber kora
  let topTools = Object.entries(companyData.toolsStats).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,count])=>({ name, count }));
  // Top site ber kora
  let topSites = Object.entries(companyData.siteStats).sort((a,b)=>b[1].visits-a[1].visits).slice(0,5).map(([id,s])=>({ id, ...s }));

  res.json({
    company: "SignalCraft",
    owner: OWNER_EMAIL,
    ownerName: "Zakir Hussain",
    time: new Date().toISOString(),
    summary: {
      totalWebsites: websites.length,
      totalVisits: companyData.totalVisits,
      totalUsers: companyData.totalUsers,
      totalToolsUsed: companyData.totalToolsUsed,
      totalOrders: companyData.totalOrders,
      totalRevenue: companyData.totalRevenue + " Taka"
    },
    websites: websites.map(w=>({
      id:w.id, name:w.name, url:w.url, status:w.status,
      visits: companyData.siteStats[w.id]?.visits||0,
      toolsUsed: companyData.siteStats[w.id]?.toolsUsed||0,
      users: companyData.siteStats[w.id]?.users||0,
      lastActive: w.lastActive
    })),
    topTools,
    topSites,
    recentLogs: companyData.logs.slice(0,30),
    recentUsers: companyData.users.slice(-10),
    note: "Sob website er sob tottho ekhane! Eita holo Company er Asol Dashboard!"
  });
});

// ============================================================================
// 6. COMPANY STATS - Choto kore - Sobai dekhte parbe
// ============================================================================
router.get("/stats", (req,res)=>{
  res.json({
    company:"SignalCraft",
    totalWebsites: websites.length,
    totalVisits: companyData.totalVisits,
    totalToolsUsed: companyData.totalToolsUsed,
    totalUsers: companyData.totalUsers
  });
});

module.exports = router;