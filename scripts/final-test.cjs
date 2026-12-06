"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { launch } = require("./lib/browser.cjs");
const DIR = path.join(__dirname, "..", "data-test4");
fs.rmSync(DIR, { recursive: true, force: true });
process.env.DATA_DIR = DIR; process.env.PORT = "8094";
require("../server/index.js");
const BASE = "http://localhost:8094";

(async () => {
  await new Promise((r) => setTimeout(r, 600));
  const b = await launch();
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await p.setViewport({ width: 1440, height: 1000 });

  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 700));
  const home = await p.evaluate(() => ({
    h2s: [...document.querySelectorAll("h2")].map((h) => h.innerText),
    canvas: !!document.querySelector(".bg-motion"),
    canvasSize: (() => { const c = document.querySelector(".bg-motion"); return c ? c.width + "x" + c.height : null; })()
  }));
  await p.screenshot({ path: "/scratch/work/f1.png" });

  // background reacts: sample pixels before and after pointer move
  const before = await p.evaluate(() => {
    const c = document.querySelector(".bg-motion");
    return c.getContext("2d").getImageData(0, 0, 200, 200).data.reduce((a, v) => a + v, 0);
  });
  await p.mouse.move(700, 400);
  await p.mouse.move(720, 420);
  await new Promise((r) => setTimeout(r, 500));
  const after = await p.evaluate(() => {
    const c = document.querySelector(".bg-motion");
    return c.getContext("2d").getImageData(0, 0, 200, 200).data.reduce((a, v) => a + v, 0);
  });

  // Hindi request
  await p.goto(BASE + "/review", { waitUntil: "networkidle2" });
  await p.type("#src", "हमें एक वेबसाइट चाहिए। आधुनिक दिखे। 5 पेज। जल्दी चाहिए। बजट 50000 रुपये। मैं तस्वीरें भेज दूंगा। कांटेक्ट फॉर्म और गैलरी चाहिए।");
  await p.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((x) => /Review the request/i.test(x.textContent));
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 1200));
  const hindi = await p.evaluate(() => ({
    lang: document.querySelector(".lang-name") ? document.querySelector(".lang-name").innerText : null,
    money: document.querySelector(".risk .big").innerText,
    board: [...document.querySelectorAll(".board .col")].map((c) => c.querySelectorAll(".item").length),
    firstQ: document.querySelector(".qlist li .q") ? document.querySelector(".qlist li .q").innerText : null,
    marks: document.querySelectorAll("#source mark").length
  }));
  await p.screenshot({ path: "/scratch/work/f2.png" });

  // Hindi tone
  await p.evaluate(() => {
    const btn = [...document.querySelectorAll(".tone button")].find((x) => x.textContent.includes("हिंदी"));
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 300));
  const hindiMsg = await p.evaluate(() => document.querySelector("pre.mono").innerText.slice(0, 80));

  // suite
  await p.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((x) => /case suite/i.test(x.textContent));
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 1000));
  const suite = await p.evaluate(() => ({
    cases: document.querySelectorAll("tbody tr").length,
    first: document.querySelector(".metric b") ? document.querySelector(".metric b").innerText : null
  }));

  await p.setViewport({ width: 390, height: 844 });
  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > 390);
  await p.screenshot({ path: "/scratch/work/f3.png" });

  console.log(JSON.stringify({ errs, home, bgChanged: before !== after, hindi, hindiMsg, suite, overflow }, null, 1));
  await b.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  process.exit(0);
})();
