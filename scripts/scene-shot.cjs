"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { launch } = require("./lib/browser.cjs");
const DIR = path.join(__dirname, "..", "data-test3");
fs.rmSync(DIR, { recursive: true, force: true });
process.env.DATA_DIR = DIR;
process.env.PORT = "8095";
require("../server/index.js");
const BASE = "http://localhost:8095";
(async () => {
  await new Promise((r) => setTimeout(r, 600));
  const b = await launch();
  const p = await b.newPage();
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await p.setViewport({ width: 1440, height: 950 });
  await p.goto(BASE + "/login", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 700));
  await p.screenshot({ path: "/scratch/work/s1.png" });
  await new Promise((r) => setTimeout(r, 900));
  await p.screenshot({ path: "/scratch/work/s2.png" });
  await new Promise((r) => setTimeout(r, 1400));
  await p.screenshot({ path: "/scratch/work/s3.png" });
  const state = await p.evaluate(() => ({
    card: getComputedStyle(document.querySelector(".login-card")).opacity,
    cone: getComputedStyle(document.querySelector(".light-cone")).opacity,
    lit: document.querySelector(".scene").classList.contains("done")
  }));
  console.log(JSON.stringify(state));
  await b.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  process.exit(0);
})();
