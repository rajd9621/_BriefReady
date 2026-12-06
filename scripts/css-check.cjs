"use strict";
const fs = require("node:fs"); const path = require("node:path");
const { launch } = require("./lib/browser.cjs");
process.env.DATA_DIR = path.join(__dirname, "..", "data-test7"); process.env.PORT = "8091";
require("../server/index.js");
(async () => {
  await new Promise((r) => setTimeout(r, 500));
  const b = await launch();
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 950 });
  await p.goto("http://localhost:8091/", { waitUntil: "networkidle2" });
  const out = await p.evaluate(() => {
    const w = document.querySelector(".hero.wrap") || document.querySelector(".wrap");
    const cs = getComputedStyle(w);
    const root = getComputedStyle(document.documentElement);
    return {
      maxVar: root.getPropertyValue("--max"),
      wrapMax: cs.maxWidth, wrapPad: cs.paddingLeft, wrapWidth: cs.width,
      heroPad: getComputedStyle(document.querySelector(".hero")).padding
    };
  });
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  fs.rmSync(path.join(__dirname, "..", "data-test7"), { recursive: true, force: true });
  process.exit(0);
})();
