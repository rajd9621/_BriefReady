/* Starts the real server, drives the real pages, prints what it found. */
"use strict";
const { launch } = require("./lib/browser.cjs");

process.env.PORT = "8099";
require("../server/index.js");

const BASE = "http://localhost:" + process.env.PORT;

(async () => {
  await new Promise((r) => setTimeout(r, 600));
  const browser = await launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("CONSOLE " + m.text()); });

  await page.setViewport({ width: 1440, height: 1000 });
  await page.goto(BASE + "/", { waitUntil: "networkidle2" });
  const home = await page.evaluate(() => ({
    h1: document.querySelector("h1").innerText,
    nav: [...document.querySelectorAll(".nav a")].map((a) => a.textContent)
  }));

  // client side navigation
  await page.click('a[href="/review"]');
  await new Promise((r) => setTimeout(r, 500));
  const route = await page.evaluate(() => location.pathname);

  await page.click("#btnExample") .catch(() => {});
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Use an example/i.test(x.textContent));
    if (b) b.click();
  });
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Review the request/i.test(x.textContent));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 1100));

  const review = await page.evaluate(() => {
    const t = (s) => { const el = document.querySelector(s); return el ? el.innerText : null; };
    return {
      money: t(".risk .big"),
      open: t(".risk .stat b"),
      board: [...document.querySelectorAll(".board .col")].map((c) => c.querySelectorAll(".item").length),
      brief: document.querySelectorAll(".briefrow").length,
      questions: document.querySelectorAll(".qlist li").length,
      checklist: document.querySelectorAll(".checklist li").length,
      marks: document.querySelectorAll("#source mark").length,
      ledger: t(".ledger")
    };
  });
  await page.screenshot({ path: "/scratch/work/r1.png" });

  // run suite
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Run the 40 case suite/i.test(x.textContent));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const suite = await page.evaluate(() => ({
    acc: document.querySelector(".metric b") ? document.querySelector(".metric b").innerText : null,
    rows: document.querySelectorAll("tbody tr").length
  }));

  // other pages
  const pages = {};
  for (const p of ["/how-it-works", "/packs", "/about", "/privacy", "/terms"]) {
    await page.goto(BASE + p, { waitUntil: "networkidle2" });
    pages[p] = await page.evaluate(() => ({
      h1: document.querySelector("h1") ? document.querySelector("h1").innerText : null,
      body: document.body.innerText.length
    }));
  }

  await page.goto(BASE + "/how-it-works", { waitUntil: "networkidle2" });
  await page.screenshot({ path: "/scratch/work/r2.png" });
  await page.goto(BASE + "/", { waitUntil: "networkidle2" });
  await page.screenshot({ path: "/scratch/work/r3.png" });

  console.log(JSON.stringify({ errors, home, route, review, suite, pages }, null, 1));
  await browser.close();
  process.exit(0);
})();
