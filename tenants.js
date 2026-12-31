const TENANTS = {
  portal: { name: "JS SignalCraft Portal", prefix: "/v1/portal", enabled: true },
  slimvox: { name: "SlimVox Studio", prefix: "/v1/slimvox", enabled: true },
  codelab: { name: "SignalCraft CodeLab", prefix: "/v1/codelab", enabled: true },
  cyberlab: { name: "Cyber Security Lab", prefix: "/v1/cyberlab", enabled: true },
  // ভবিষ্যতের অ্যাপ/সার্ভিসের জন্য প্রস্তুত স্লট
  mobile_app: { name: "JS SignalCraft App", prefix: "/v1/mobile_app", enabled: false },
  ai_worker: { name: "SignalCraft AI Worker", prefix: "/v1/ai_worker", enabled: false }
};

function getTenantKeys() {
  return {
    portal: process.env.KEY_PORTAL || "",
    slimvox: process.env.KEY_SLIMVOX || "",
    codelab: process.env.KEY_CODELAB || "",
    cyberlab: process.env.KEY_CYBERLAB || "",
    mobile_app: process.env.KEY_MOBILE_APP || "",
    ai_worker: process.env.KEY_AI_WORKER || ""
  };
}

module.exports = { TENANTS, getTenantKeys };