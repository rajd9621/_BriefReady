"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { launch } = require("./lib/browser.cjs");
const DIR = path.join(__dirname, "..", "data-test5");
fs.rmSync(DIR, { recursive: true, force: true });
process.env.DATA_DIR = DIR; process.env.PORT = "8093";
require("../server/index.js");
const BASE = "http://localhost:8093";
(async () => {
  await new Promise((r) => setTimeout(r, 600));
  const b = await launch();
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await p.setViewport({ width: 1440, height: 950 });

  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  const before = await p.evaluate(() => document.querySelectorAll(".reveal.in").length);
  await p.evaluate(() => window.scrollTo(0, 900));
  await new Promise((r) => setTimeout(r, 900));
  const after = await p.evaluate(() => ({
    inView: document.querySelectorAll(".reveal.in").length,
    total: document.querySelectorAll(".reveal").length,
    bar: !!document.querySelector(".route-bar"),
    page: !!document.querySelector(".page")
  }));
  await p.screenshot({ path: "/scratch/work/m1.png" });

  // route change animation
  await p.goto(BASE + "/review", { waitUntil: "networkidle2" });
  await p.evaluate(() => {
    const b1 = [...document.querySelectorAll("button")].find((x) => /Use an example/i.test(x.textContent));
    if (b1) b1.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  await p.evaluate(() => {
    const b2 = [...document.querySelectorAll("button")].find((x) => /Review the request/i.test(x.textContent));
    if (b2) b2.click();
  });
  await new Promise((r) => setTimeout(r, 620));
  const mid = await p.evaluate(() => { const el = document.querySelector(".risk .stat b"); return el ? el.innerText : null; });
  await new Promise((r) => setTimeout(r, 1200));
  const end = await p.evaluate(() => { const el = document.querySelector(".risk .stat b"); return el ? el.innerText : null; });

  await p.setViewport({ width: 390, height: 844 });
  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > 390);

  console.log(JSON.stringify({ errs, before, after, countUp: { mid, end }, overflow }, null, 1));
  await b.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  process.exit(0);
})();
