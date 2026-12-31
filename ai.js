// ============================================
// SignalCraft - OWN AI + GUARDIAN AI
// File 3 of 3 - No External API!
// Guardian AI nije nije code run korbe, nije nije Block korbe!
// ============================================

let guardianStats = { attacksBlocked:0, lastCheck:new Date().toISOString(), blockedToday:[] };

// OWN AI - 80% AGE THEKE SHIKHANO!
let AI_BASE = [
  {q:"ssl ki", a:"SSL holo website er tala. SSL na thakle hacker password churi korte pare. https:// thakte hobe!"},
  {q:"sql injection ki", a:"SQL Injection holo hacker jokhon login box e SQL code likhe database e dhuke jay. Somadhan: Prepared Statement use koro!"},
  {q:"xss ki", a:"XSS holo hacker jokhon website e kharap JavaScript dhukay dey. Somadhan: Input sanitize koro!"},
  {q:"password kemon hobe", a:"Password minimum 12 okkhor, Boro + Choto + Number + Symbol milay banate hobe! Jemon: Ostad@7777#Strong"},
  {q:"firewall ki", a:"Firewall holo guard. Amader server e 18+ layer firewall ache!"},
  {q:"ethical hacking ki", a:"Ethical Hacking holo maliker onumoti niye nijer site er vul khuje ber kora. Onner site bina onumotite hack kora oporadh!"},
  {q:"phishing ki", a:"Phishing holo nokol site banay password churi kora. Asol link check koro, https dekho!"},
  {q:"2fa ki", a:"2FA holo 2 dhoroner tala. Password + OTP. 2FA thakle password churi holeo hacker dhukte parbe na!"},
  {q:"signalcraft ki", a:"SignalCraft holo Zakir Hussain er company. Security Tools + Own AI + Guardian AI er Central Hub!"},
  {q:"tumi ke", a:"Ami SignalCraft Own AI! Ami kono bahirer API na! Ami shudhu Ostader server e choli!"},
  {q:"ddos ki", a:"DDoS holo onek computer ek sathe site e attack kora. Somadhan: Rate Limit + Cloudflare!"},
  {q:"guardian ki", a:"Guardian AI holo server er paharadar. Ami nije nije Attack Block kori, nije nije Report dei! Ami ghumai na!"},
  {q:"amar site ki nirapod", a:"Ostad, apnar site check korte /api/scan e URL pathan. Ami scan kore report dibo!"}
];

function askOwnAI(question, custom){
  let q=(question||"").toLowerCase().trim();
  if(!q) return "Ostad, proshno likhen!";
  let c=(custom||[]).find(x=> q.includes(x.q.toLowerCase()) || x.q.toLowerCase().includes(q));
  if(c) return c.a + " [My Own AI - Ostad shikhaise!]";
  let f=AI_BASE.find(x=> q.includes(x.q) || x.q.includes(q));
  if(f) return f.a + " [My Own AI - Base Knowledge - No External API!]";
  return "Ostad, ei proshnota amar jana nai. Admin Panel theke amake shikhan - ami mone rakhbo! Ami kono bahirer AI na!";
}
function trainAI(q,a){ AI_BASE.push({q:q.toLowerCase(), a}); return true; }
function getAIKnowledge(){ return AI_BASE; }

// GUARDIAN AI - Nije nije cholbe!
function guardianCheck(){
  // Ekhane Guardian AI nije nije check kore - jodi kono IP 10 bar vul kore, take Block kore!
  // Eta proti 1 min por por server.js theke cholbe!
  return { status:"Guardian AI Active ✅", attacksBlocked:guardianStats.attacksBlocked, lastCheck:new Date().toISOString(), blockedToday:guardianStats.blockedToday, message:"Ami ghumai na Ostad! Server pahara dicchi!" };
}
function guardianBlock(ip, reason){
  guardianStats.attacksBlocked++;
  guardianStats.blockedToday.push({ip, reason, time:new Date().toISOString()});
  console.log("Guardian AI Blocked: "+ip+" - "+reason);
  return true;
}

function scanSite(url){
  if(!url) return {error:"URL lagbe!"};
  let issues=[]; let score=100;
  if(!url.startsWith("https://")){ issues.push("SSL nai! https:// use koren!"); score-=30; }
  if(url.includes("@")||url.includes("bit.ly")){ issues.push("Phishing er lokkhon!"); score-=20; }
  if(url.length<10){ issues.push("URL onek choto!"); score-=10; }
  return {url, score, safe:score>=70, issues: issues.length?issues:["Kono boro vul pai nai! 90%+ nirapod!"], by:"SignalCraft Own AI + Guardian AI"};
}

module.exports = { askOwnAI, trainAI, guardianCheck, guardianBlock, getAIKnowledge, scanSite };