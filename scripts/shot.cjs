"use strict";
const { launch } = require("./lib/browser.cjs");
process.env.PORT = "8098";
require("../server/index.js");
const BASE = "http://localhost:8098";
(async () => {
  await new Promise((r) => setTimeout(r, 600));
  const b = await launch();
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.setViewport({ width: 1440, height: 1000 });
  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  await p.screenshot({ path: "/scratch/work/h1.png" });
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
  await new Promise((r) => setTimeout(r, 1200));
  await p.screenshot({ path: "/scratch/work/h2.png" });
  await p.setViewport({ width: 390, height: 844 });
  await p.goto(BASE + "/", { waitUntil: "networkidle2" });
  await p.screenshot({ path: "/scratch/work/h3.png" });
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth > 390);
  console.log(JSON.stringify({ errs, overflow }));
  await b.close();
  process.exit(0);
})();
