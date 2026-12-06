"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { launch } = require("./lib/browser.cjs");
const DIR = path.join(__dirname, "..", "data-test6");
fs.rmSync(DIR, { recursive: true, force: true });
process.env.DATA_DIR = DIR; process.env.PORT = "8092";
require("../server/index.js");
const BASE = "http://localhost:8092";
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
  await new Promise((r) => setTimeout(r, 800));
  const light = await p.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    paper: getComputedStyle(document.body).backgroundColor,
    btn: !!document.querySelector(".theme-btn")
  }));
  await p.screenshot({ path: "/scratch/work/t-light.png" });

  await p.click(".theme-btn");
  await new Promise((r) => setTimeout(r, 700));
  const dark = await p.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    paper: getComputedStyle(document.body).backgroundColor,
    stored: localStorage.getItem("br-theme")
  }));
  await p.screenshot({ path: "/scratch/work/t-dark.png" });

  await p.goto(BASE + "/review", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 400));
  const kept = await p.evaluate(() => document.documentElement.getAttribute("data-theme"));
  await p.evaluate(() => {
    const b1 = [...document.querySelectorAll("button")].find((x) => /Use an example/i.test(x.textContent));
    if (b1) b1.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  await p.evaluate(() => {
    const b2 = [...document.querySelectorAll("button")].find((x) => /Review the request/i.test(x.textContent));
    if (b2) b2.click();
  });
  await new Promise((r) => setTimeout(r, 1200));
  await p.screenshot({ path: "/scratch/work/t-dark-review.png" });

  await p.setViewport({ width: 390, height: 844 });
  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > 390);

  console.log(JSON.stringify({ errs, light, dark, kept, overflow }, null, 1));
  await b.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  process.exit(0);
})();
