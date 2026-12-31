const DEFAULT_FLAGS = {
  // বর্তমান সক্রিয় ফিচার
  tenant_ingest: true,
  admin_panel: true,
  guard_scoring: true,
  portal_config_sync: true,

  // ভবিষ্যতের / অ্যাডমিন থেকে অন করার ফিচার (ডিফল্ট OFF)
  auto_ip_block: false,       // রিস্ক স্কোর বেশি হলে অটো ব্লক
  strict_guard_mode: false,   // কড়া থ্রেশহোল্ড প্রোফাইল
  ai_node_connector: false,   // ভবিষ্যতের নিজস্ব AI সার্ভিস কানেক্টর
  webhooks_dispatch: false,   // ইভেন্ট আসলে বাইরের হুকে পাঠানো
  audit_export: false,        // JSON অডিট স্ন্যাপশট এক্সপোর্ট
  billing_ledger: false       // ভবিষ্যতের অ্যাপ/সাবস্ক্রিপশন রেকর্ড
};

module.exports = { DEFAULT_FLAGS };