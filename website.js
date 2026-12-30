// ============================================================================
// SignalCraft - Sob Website er Register - Central Hub er Heart!
// ============================================================================
// Niyom:
//  - Notun website banaile ekhane 1 ta block jog korben!
//  - id ta choto hater, space chara diben - jemon: shop, blog, news
//  - Ar kichu korte hobe na! Hub nijei chine nibe!
// ============================================================================

module.exports = {
  company: "SignalCraft",
  owner: "jsakir21@gmail.com",
  ownerName: "Zakir Hussain",
  hubVersion: "2.0.0",
  totalWebsites: 3, // Notun jog korle eitao baraben!

  websites: [
    {
      id: "main",
      name: "Main Website - SignalCraft",
      repo: "JS-SignalCraft-",
      repoUrl: "https://github.com/bddeveloperstudio/JS-SignalCraft-",
      url: "https://bddeveloperstudio.github.io/JS-SignalCraft-",
      type: "Main Website",
      category: "Main",
      description: "Company er mul website - 15 ta tools ekhane dekhabe",
      status: "Live ✅",
      owner: "jsakir21@gmail.com",
      createdAt: "2026-01-01",
      features: ["15 Tools", "AdSense", "Home", "About", "Contact", "Privacy"],
      visits: 0,
      lastActive: null
    },
    {
      id: "admin",
      name: "Admin Panel - SignalCraft",
      repo: "JS-SignalCraft-admin-",
      repoUrl: "https://github.com/bddeveloperstudio/JS-SignalCraft-admin-",
      url: "https://bddeveloperstudio.github.io/JS-SignalCraft-admin-",
      type: "Admin Panel",
      category: "Admin",
      description: "Shudhu Malik dhukte parbe - Sob website control korbe ekhan theke",
      status: "Live ✅",
      owner: "jsakir21@gmail.com",
      createdAt: "2026-01-01",
      features: ["Dashboard", "Users", "Ads Control", "Websites Control", "Tools On/Off"],
      visits: 0,
      lastActive: null,
      private: true, // Shudhu Malik!
      door: "/admin-login"
    },
    {
      id: "tools",
      name: "Net Tools Server - SignalCraft",
      repo: "Server-scan",
      repoUrl: "https://github.com/bddeveloperstudio/Server-scan",
      url: "https://js-signalcraft-server.onrender.com",
      type: "Company Server - Central Hub",
      category: "Server",
      description: "Company er Central Hub Server - Sob website er maa server",
      status: "Live ✅",
      owner: "jsakir21@gmail.com",
      createdAt: "2026-01-01",
      features: ["15 Tools API", "Hub API", "Dashboard API", "Track API", "Admin Door"],
      visits: 0,
      lastActive: null
    }

    // ========================================================================
    // VOBISSOTE NOTUN WEBSITE BANALE EKHANE JOG KORBEN - UDAHORON:
    // ========================================================================
    // ,
    // {
    //   id: "shop",
    //   name: "SignalCraft Shop",
    //   repo: "SignalCraft-Shop",
    //   repoUrl: "https://github.com/bddeveloperstudio/SignalCraft-Shop",
    //   url: "https://bddeveloperstudio.github.io/SignalCraft-Shop",
    //   type: "E-Commerce Shop",
    //   category: "Shop",
    //   description: "SignalCraft er Shop - Product sell hobe",
    //   status: "Live ✅",
    //   owner: "jsakir21@gmail.com",
    //   createdAt: "2026-02-01",
    //   features: ["Products", "Cart", "Bkash Payment", "Orders"],
    //   visits: 0,
    //   lastActive: null
    // },
    // {
    //   id: "blog",
    //   name: "SignalCraft Blog",
    //   repo: "SignalCraft-Blog",
    //   repoUrl: "https://github.com/bddeveloperstudio/SignalCraft-Blog",
    //   url: "https://bddeveloperstudio.github.io/SignalCraft-Blog",
    //   type: "Blog",
    //   category: "Blog",
    //   description: "SignalCraft er Blog - Article likhben",
    //   status: "Live ✅",
    //   owner: "jsakir21@gmail.com",
    //   createdAt: "2026-02-01",
    //   features: ["Articles", "Comments", "AdSense"],
    //   visits: 0,
    //   lastActive: null
    // },
    // {
    //   id: "news",
    //   name: "SignalCraft News",
    //   repo: "SignalCraft-News",
    //   repoUrl: "https://github.com/bddeveloperstudio/SignalCraft-News",
    //   url: "https://bddeveloperstudio.github.io/SignalCraft-News",
    //   type: "News Site",
    //   category: "News",
    //   description: "SignalCraft er News Site",
    //   status: "Live ✅",
    //   owner: "jsakir21@gmail.com",
    //   createdAt: "2026-03-01",
    //   features: ["News", "Breaking", "AdSense"],
    //   visits: 0,
    //   lastActive: null
    // }
  ]
};