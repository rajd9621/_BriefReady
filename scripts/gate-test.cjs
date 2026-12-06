"use strict";
const fs = require("node:fs"); const path = require("node:path");
const { launch } = require("./lib/browser.cjs");
process.env.DATA_DIR = path.join(__dirname, "..", "data-test9"); process.env.PORT = "8089";
require("../server/index.js");
(async () => {
  await new Promise((r) => setTimeout(r, 500));
  const b = await launch();
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 1000 });
  await p.goto("http://localhost:8089/review", { waitUntil: "networkidle2" });
  await p.type("#src", "We need a 6 page WordPress site with contact form, gallery and blog. I will send all the content and images. Go live by 20 January. Budget 120000. Two rounds of revisions. Use our brand guide. Domain and hosting we have.");
  await p.evaluate(() => { const b2 = [...document.querySelectorAll("button")].find(x => /Review the request/i.test(x.textContent)); if (b2) b2.click(); });
  await new Promise((r) => setTimeout(r, 1400));
  const out = await p.evaluate(() => ({
    clarity: document.querySelector(".clarity-num b").innerText,
    locked: document.querySelector(".actions").classList.contains("locked"),
    lock: document.querySelector(".export-lock") ? document.querySelector(".export-lock").innerText : null,
    band: document.querySelector(".clarity").className
  }));
  await p.screenshot({ path: "/scratch/work/g1.png" });
  console.log(JSON.stringify(out));
  await b.close();
  fs.rmSync(path.join(__dirname, "..", "data-test9"), { recursive: true, force: true });
  process.exit(0);
})();
