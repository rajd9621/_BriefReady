/* Resolves a browser and puppeteer without hard coding one machine's paths.
 * Set CHROME_PATH if your Chrome or Chromium is somewhere unusual, and
 * PUPPETEER_PATH if puppeteer-core is installed outside this project. */
"use strict";

const fs = require("node:fs");

function loadPuppeteer() {
  const tries = [process.env.PUPPETEER_PATH, "puppeteer-core", "/usr/lib/node_modules/puppeteer-core"];
  for (const t of tries) {
    if (!t) continue;
    try { return require(t); } catch (e) { /* try the next one */ }
  }
  throw new Error("puppeteer-core is not installed. Run: npm i -D puppeteer-core, or set PUPPETEER_PATH.");
}

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = [
    "/usr/local/bin/chromium", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium"
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error("No Chrome or Chromium found. Set CHROME_PATH to the binary.");
}

async function launch(extra) {
  const puppeteer = loadPuppeteer();
  return puppeteer.launch(Object.assign({
    executablePath: chromePath(),
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  }, extra || {}));
}

module.exports = { launch, chromePath, loadPuppeteer };
