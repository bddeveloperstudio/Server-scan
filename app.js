import { db, ref, onValue, push } from "./firebase-config.js";

// ডিফল্ট সেটিংস (Firebase এ কিছু না থাকলে এগুলো দেখাবে)
let siteSettings = {
  siteName: "Server Doctor",
  tagline: "JS SignalCraft • Security Tools",
  logoUrl: "",
  contactEmail: "mdzakir2007zakir@gmail.com",
  reportPrice: 500,
  fixPrice: "2000-5000",
  paymentNumber: "Contact admin for bKash/Nagad",
  adsenseCode: ""
};

// ১৫টি টুলসের লিস্ট
const TOOLS = [
  { id: "port-scanner", icon: "🔌", name: "1. Port Scanner", desc: "কোন Port খোলা এবং কোনটা বন্ধ তার নিরাপত্তা বিশ্লেষণ।" },
  { id: "header-checker", icon: "🛡️", name: "2. Security Header Checker", desc: "HTTPS, X-Frame-Options ও CSP হেডার চেক।" },
  { id: "ssl-checker", icon: "🔒", name: "3. SSL / HTTPS Checker", desc: "সাইটে SSL তালা ও HTTPS কানেকশন যাচাই।" },
  { id: "firewall-checker", icon: "🧱", name: "4. Firewall Status Checker", desc: "WAF ও ফায়ারওয়াল সুরক্ষা এবং পোর্ট গাইড।" },
  { id: "admin-checker", icon: "🔑", name: "5. Admin Panel Checker", desc: "/admin, /login পেজ সবার জন্য খোলা কিনা চেক।" },
  { id: "fake-link", icon: "🕵️", name: "6. Fake Link Checker", desc: "ফিশিং বা নকল লিংক শনাক্তকরণ।" },
  { id: "password-checker", icon: "🔐", name: "7. Password Strength Checker", desc: "পাসওয়ার্ড কতটা শক্তিশালী—৪ এর মধ্যে স্কোর।" },
  { id: "speed-update", icon: "⚡", name: "8. Speed + Update Checker", desc: "সাইটের লোড স্পিড ও পুরাতন সফটওয়্যার রিস্ক চেক।" },
  { id: "subdomain-finder", icon: "🌐", name: "9. Subdomain Finder", desc: "ডোমেইনের DNS ও সাবডোমেইন রিস্ক লুকআপ।" },
  { id: "sqli-checker", icon: "💉", name: "10. SQL Injection Checker", desc: "ইনপুট পেলোড অডিট ও Prepared Statement গাইড।" },
  { id: "xss-checker", icon: "📜", name: "11. XSS Checker", desc: "ক্ষতিকর স্ক্রিপ্ট ইনপুট টেস্ট ও Input Filter গাইড।" },
  { id: "open-redirect", icon: "↪️", name: "12. Open Redirect Checker", desc: "অন্য সাইটে রিডাইরেক্ট করার দুর্বলতা যাচাই।" },
  { id: "dir-checker", icon: "📁", name: "13. Directory / File Checker", desc: "/.env, /backup.zip, /config.php এক্সপোজার চেক।" },
  { id: "server-leak", icon: "🖥️", name: "14. Server Info Leak Checker", desc: "সার্ভার ভার্সন (যেমন Apache) লিক হচ্ছে কিনা চেক।" },
  { id: "full-report", icon: "👑", name: "15. Full Security Report", desc: "১৪টি টুলের সম্মিলিত বাংলা PDF রিপোর্ট ও অর্ডার।", king: true }
];

// Firebase থেকে অ্যাডমিন সেটিংস রিয়েলটাইম লোড
onValue(ref(db, "serverDoctor/settings"), (snapshot) => {
  if (snapshot.exists()) {
    siteSettings = { ...siteSettings, ...snapshot.val() };
    applySettings();
  }
});

function applySettings() {
  document.getElementById("site-name").textContent = siteSettings.siteName;
  document.getElementById("site-tagline").textContent = siteSettings.tagline;
  document.getElementById("footer-brand").textContent = `${siteSettings.siteName} — JS SignalCraft`;
  document.getElementById("hero-price").textContent = `${siteSettings.reportPrice} ৳`;

  const emailEl = document.getElementById("footer-email");
  emailEl.textContent = siteSettings.contactEmail;
  emailEl.href = `mailto:${siteSettings.contactEmail}`;

  const logoEl = document.getElementById("site-logo");
  if (siteSettings.logoUrl) {
    logoEl.src = siteSettings.logoUrl;
    logoEl.style.display = "block";
  }

  if (siteSettings.adsenseCode) {
    document.getElementById("adsense-slot").innerHTML = siteSettings.adsenseCode;
  }
}

// কার্ড গ্রিড রেন্ডার করা
function renderTools() {
  const grid = document.getElementById("tools-grid");
  grid.innerHTML = TOOLS.map(t => `
    <div class="tool-card ${t.king ? 'king-tool' : ''}">
      <span class="tool-tag ${t.king ? 'tag-paid' : 'tag-free'}">${t.king ? siteSettings.reportPrice + ' ৳' : 'FREE'}</span>
      <div>
        <div class="tool-icon">${t.icon}</div>
        <h4>${t.name}</h4>
        <p>${t.desc}</p>
      </div>
      <button class="tool-btn" onclick="window.openToolModal('${t.id}')">Check Now →</button>
    </div>
  `).join("");
}

window.quickScan = function() {
  const url = document.getElementById("hero-url").value.trim();
  if (!url) return alert("অনুগ্রহ করে একটি ওয়েবসাইটের URL লিখুন!");
  window.openToolModal("full-report", url);
};

window.openToolModal = function(toolId, prefill = "") {
  const tool = TOOLS.find(x => x.id === toolId);
  if (!tool) return;

  document.getElementById("modal-title").textContent = `${tool.icon} ${tool.name}`;
  document.getElementById("modal-desc").textContent = tool.desc;
  document.getElementById("modal-result").innerHTML = "";

  const placeholder =
    toolId === "password-checker" ? "পাসওয়ার্ড লিখে টেস্ট করুন..." :
    toolId === "sqli-checker" ? "টেস্ট ইনপুট (যেমন: ' OR 1=1 --)" :
    toolId === "xss-checker" ? "টেস্ট ইনপুট (যেমন: <script>alert(1)</script>)" :
    "https://example.com";

  document.getElementById("modal-body").innerHTML = `
    <input type="${toolId === 'password-checker' ? 'password' : 'text'}" id="tool-input" class="modal-input" value="${prefill}" placeholder="${placeholder}" />
    <button class="btn-primary" style="width:100%;" onclick="window.runTool('${toolId}')">Run Security Check</button>
  `;

  document.getElementById("tool-modal").classList.add("active");
};

window.closeModal = function() {
  document.getElementById("tool-modal").classList.remove("active");
};

window.runTool = async function(toolId) {
  const val = document.getElementById("tool-input").value.trim();
  const out = document.getElementById("modal-result");
  if (!val) {
    out.innerHTML = `<div class="result-box" style="color:red;">অনুগ্রহ করে ইনপুট দিন!</div>`;
    return;
  }

  // 7. Password Strength Checker
  if (toolId === "password-checker") {
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const label = score >= 4 ? "খুবই শক্তিশালী 💪" : score === 3 ? "মাঝারি শক্তিশালী" : "দুর্বল পাসওয়ার্ড ⚠️";
    out.innerHTML = `<div class="result-box"><strong>স্কোর: ${score} / 4</strong><br/>অবস্থা: ${label}</div>`;
    return;
  }

  // 10. SQLi Checker
  if (toolId === "sqli-checker") {
    const risky = /('|--|;|union\s+select|or\s+1=1)/i.test(val);
    out.innerHTML = `<div class="result-box">
      ${risky
        ? `<strong style="color:#ef4444;">⚠️ SQL Injection প্যাটার্ন ধরা পড়েছে!</strong><br/>সমাধান: ডাটাবেস কুয়েরিতে সরাসরি ইনপুট না বসিয়ে <b>Prepared Statement (Parameterized Query)</b> ব্যবহার করুন।`
        : `<strong style="color:#10b981;">✅ এই ইনপুটে সরাসরি SQLi প্যাটার্ন পাওয়া যায়নি।</strong>`}
    </div>`;
    return;
  }

  // 11. XSS Checker
  if (toolId === "xss-checker") {
    const risky = /<script|onerror=|onload=|javascript:/i.test(val);
    out.innerHTML = `<div class="result-box">
      ${risky
        ? `<strong style="color:#ef4444;">⚠️ XSS স্ক্রিপ্ট প্যাটার্ন শনাক্ত হয়েছে!</strong><br/>সমাধান: ইউজার ইনপুট দেখানোর আগে <b>Input Filter / HTML Escaping</b> এবং Content-Security-Policy (CSP) ব্যবহার করুন।`
        : `<strong style="color:#10b981;">✅ এই ইনপুটে XSS স্ক্রিপ্ট পাওয়া যায়নি।</strong>`}
    </div>`;
    return;
  }

  // 9. Subdomain Finder (Real Cloudflare DNS-over-HTTPS Lookup)
  if (toolId === "subdomain-finder") {
    const domain = val.replace(/^https?:\/\//, "").split("/")[0];
    out.innerHTML = `<div class="result-box">DNS চেক করা হচ্ছে...</div>`;
    try {
      const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=A`, {
        headers: { Accept: "application/dns-json" }
      });
      const data = await res.json();
      const ips = data.Answer ? data.Answer.map(a => a.data).join(", ") : "পাওয়া যায়নি";
      out.innerHTML = `<div class="result-box">
        <strong>ডোমেইন:</strong> ${domain}<br/>
        <strong>DNS IP:</strong> ${ips}<br/>
        <strong>পরামর্শ:</strong> <code>blog.${domain}</code>, <code>shop.${domain}</code>, <code>dev.${domain}</code> এর মতো অব্যবহৃত সাবডোমেইনগুলো বন্ধ বা প্রোটেক্ট রাখুন।
      </div>`;
    } catch {
      out.innerHTML = `<div class="result-box" style="color:red;">DNS চেক করতে সমস্যা হয়েছে।</div>`;
    }
    return;
  }

  // 15. Full Report (KING TOOL) + Firebase Order Save
  if (toolId === "full-report") {
    const isHttps = val.startsWith("https://");
    out.innerHTML = `<div class="result-box">
      <h4>👑 Full Website Security Report</h4>
      <p><strong>টার্গেট সাইট:</strong> ${val}</p>
      <p><strong>HTTPS / SSL:</strong> ${isHttps ? "✅ সক্রিয়" : "⚠️ নিষ্ক্রিয় (জরুরি ভিত্তিতে SSL লাগান)"}</p>
      <hr style="margin:10px 0; border:none; border-top:1px solid #cbd5e1;" />
      <p>পূর্ণাঙ্গ ১৪টি টুলের গভীর অডিট, PDF রিপোর্ট ও ফিক্সিং গাইডের জন্য:</p>
      <p><strong>রিপোর্ট চার্জ:</strong> ${siteSettings.reportPrice} টাকা | <strong>ফিক্সিং:</strong> ${siteSettings.fixPrice} টাকা</p>
      <p><strong>পেমেন্ট নাম্বার:</strong> ${siteSettings.paymentNumber}</p>
      <button class="btn-primary" style="margin-top:8px;" onclick="window.print()">🖨️ PDF প্রিন্ট / সেভ</button>
      <button class="btn-primary" style="margin-top:8px; background:#10b981;" onclick="window.requestFullReport('${val}')">📩 পেইড রিপোর্ট অর্ডার করুন</button>
    </div>`;
    return;
  }

  // অন্যান্য টুলের জন্য সাধারণ চেকলিস্ট ও সিকিউরিটি গাইড
  const isHttps = val.startsWith("https://");
  out.innerHTML = `<div class="result-box">
    <strong>টার্গেট:</strong> ${val}<br/>
    <strong>HTTPS স্ট্যাটাস:</strong> ${isHttps ? "✅ চালু আছে" : "⚠️ HTTPS চালু নেই"}<br/>
    <strong>বাংলা গাইড:</strong> সরাসরি সার্ভার সাইড গভীর স্ক্যানের জন্য ব্রাউজারের CORS সিকিউরিটি সীমাবদ্ধতা থাকে। সম্পূর্ণ সার্ভার অডিটের জন্য <b>১৫ নম্বর Full Security Report</b> ব্যবহার করুন।
  </div>`;
};

// Firebase এ রিপোর্ট অর্ডার সেভ করা
window.requestFullReport = async function(targetUrl) {
  const phone = prompt("আপনার মোবাইল বা WhatsApp নাম্বার দিন (রিপোর্ট পাঠানোর জন্য):");
  if (!phone) return;
  try {
    await push(ref(db, "serverDoctor/orders"), {
      url: targetUrl,
      phone: phone,
      price: siteSettings.reportPrice,
      status: "pending",
      createdAt: new Date().toISOString()
    });
    alert("আপনার অর্ডার সফলভাবে জমা হয়েছে! শীঘ্রই যোগাযোগ করা হবে।");
  } catch (e) {
    alert("অর্ডার জমা দিতে সমস্যা হয়েছে।");
  }
};

renderTools();
applySettings();