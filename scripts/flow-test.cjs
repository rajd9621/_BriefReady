"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { launch } = require("./lib/browser.cjs");

const DIR = path.join(__dirname, "..", "data-test2");
fs.rmSync(DIR, { recursive: true, force: true });
process.env.DATA_DIR = DIR;
process.env.PORT = "8096";
require("../server/index.js");

const BASE = "http://localhost:8096";

(async () => {
  await new Promise((r) => setTimeout(r, 600));
  const browser = await launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("CONSOLE " + m.text()); });
  await page.setViewport({ width: 1440, height: 950 });

  // 1. login page mid animation
  await page.goto(BASE + "/login", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 1200));
  const mid = await page.evaluate(() => {
    const card = document.querySelector(".login-card");
    return { opacity: getComputedStyle(card).opacity, cone: getComputedStyle(document.querySelector(".light-cone")).opacity };
  });
  await page.screenshot({ path: "/scratch/work/l1.png" });

  await new Promise((r) => setTimeout(r, 1600));
  const after = await page.evaluate(() => {
    const card = document.querySelector(".login-card");
    return { opacity: getComputedStyle(card).opacity, cone: getComputedStyle(document.querySelector(".light-cone")).opacity };
  });
  await page.screenshot({ path: "/scratch/work/l2.png" });

  // 2. sign up
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".login-tabs button")].find((x) => /Create account/i.test(x.textContent));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  await page.type('input[autocomplete="name"]', "Raj Dubey");
  await page.type('input[type="email"]', "raj@hellfire.in");
  await page.type('input[type="password"]', "password123");
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 900));
  const afterSignup = await page.evaluate(() => ({ path: location.pathname, h1: document.querySelector("h1").innerText }));

  // 3. review and save
  await page.goto(BASE + "/review", { waitUntil: "networkidle2" });
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Use an example/i.test(x.textContent));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Review the request/i.test(x.textContent));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 1200));
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("button")].find((x) => /Save to history/i.test(x.textContent));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const saved = await page.evaluate(() => {
    const note = document.querySelector(".saved-note");
    const btn = [...document.querySelectorAll("button")].find((x) => /saved brief/i.test(x.textContent));
    return { note: note ? note.innerText : null, button: btn ? btn.innerText : null };
  });
  await page.screenshot({ path: "/scratch/work/l3.png" });

  // 4. history
  await page.goto(BASE + "/history", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 500));
  const history = await page.evaluate(() => ({
    rows: document.querySelectorAll(".history-row").length,
    title: document.querySelector(".history-row h3") ? document.querySelector(".history-row h3").innerText : null,
    meta: document.querySelector(".history-meta") ? document.querySelector(".history-meta").innerText : null
  }));
  await page.screenshot({ path: "/scratch/work/l4.png" });

  // 5. reopen the saved brief
  await page.click(".history-row a");
  await new Promise((r) => setTimeout(r, 1000));
  const reopened = await page.evaluate(() => ({
    path: location.pathname + location.search,
    chars: document.querySelector("textarea") ? document.querySelector("textarea").value.length : 0,
    brief: document.querySelectorAll(".briefrow").length
  }));

  // 6. mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(BASE + "/login", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 2900));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > 390);
  await page.screenshot({ path: "/scratch/work/l5.png" });

  console.log(JSON.stringify({ errors, mid, after, afterSignup, saved, history, reopened, overflow }, null, 1));
  await browser.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  process.exit(0);
})();
