const fs = require("fs");
const path = require("path");

const BASE_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data-store");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJson(fileName, fallback) {
  ensureDir(BASE_DIR);
  const fullPath = path.join(BASE_DIR, fileName);
  if (!fs.existsSync(fullPath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(fileName, data) {
  ensureDir(BASE_DIR);
  const fullPath = path.join(BASE_DIR, fileName);
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), "utf8");
}

module.exports = { readJson, writeJson, BASE_DIR };