"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { launch } = require("./lib/browser.cjs");
const DIR = path.join(__dirname, "..", "data-test8");
fs.rmSync(DIR, { recursive: true, force: true });
process.env.DATA_DIR = DIR; process.env.PORT = "8090";
require("../server/index.js");
const BASE = "http://localhost:8090";

(async () => {
  await new Promise((r) => setTimeout(r, 600));
  const b = await launch();
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE " + m.text()); });
  await p.setViewport({ width: 1440, height: 1000 });
  await p.goto(BASE + "/review", { waitUntil: "networkidle2" });

  async function review() {
    await p.evaluate(() => {
      const b2 = [...document.querySelectorAll("button")].find((x) => /Review the request/i.test(x.textContent));
      if (b2) b2.click();
    });
    await new Promise((r) => setTimeout(r, 1400));
  }

  // 1. text
  await p.type("#src", "Hi, need a website. Modern look. ASAP. Budget flexible. I'll send photos.");
  await review();
  const textRun = await p.evaluate(() => ({
    clarity: document.querySelector(".clarity-num b") ? document.querySelector(".clarity-num b").innerText : null,
    locked: document.querySelector(".actions").classList.contains("locked"),
    lock: document.querySelector(".export-lock") ? document.querySelector(".export-lock").innerText : null,
    guard: document.querySelector(".ledger") ? document.querySelector(".ledger").innerText.replace(/\s+/g, " ").slice(0, 90) : null
  }));

  // 2. reply loop
  await p.type(".reply-input", "5 pages. Go live by 20 January. Budget 80000. Two rounds of revisions.");
  await p.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((x) => /Update to version/i.test(x.textContent));
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 1400));
  const loop = await p.evaluate(() => ({
    versions: document.querySelectorAll(".vchip").length,
    clarity: document.querySelector(".clarity-num b") ? document.querySelector(".clarity-num b").innerText : null,
    resolved: document.querySelectorAll(".diff div:first-child p").length,
    locked: document.querySelector(".actions").classList.contains("locked")
  }));
  await p.screenshot({ path: "/scratch/work/u1.png" });

  // 3. file ingestion
  const results = {};
  for (const [name, file] of [["pdf", "/scratch/work/sample.pdf"], ["docx", "/scratch/work/sample.docx"], ["png", "/scratch/work/sample.png"]]) {
    await p.goto(BASE + "/review", { waitUntil: "networkidle2" });
    const input = await p.$("#file");
    await input.uploadFile(file);
    await new Promise((r) => setTimeout(r, name === "png" ? 12000 : 3500));
    results[name] = await p.evaluate(() => ({
      chars: document.querySelector("#src") ? document.querySelector("#src").value.length : 0,
      head: document.querySelector("#src") ? document.querySelector("#src").value.slice(0, 70) : "",
      chip: document.querySelector(".filechip") ? document.querySelector(".filechip").innerText : null,
      err: document.querySelector(".form-error") ? document.querySelector(".form-error").innerText : null
    }));
  }

  console.log(JSON.stringify({ errs, textRun, loop, results }, null, 1));
  await b.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  process.exit(0);
})();
