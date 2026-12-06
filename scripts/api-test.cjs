/* Exercises the real HTTP API against the real store. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const DIR = path.join(__dirname, "..", "data-test");
fs.rmSync(DIR, { recursive: true, force: true });
process.env.DATA_DIR = DIR;
process.env.PORT = "8097";
require("../server/index.js");

const BASE = "http://localhost:8097";
let cookie = "";

async function call(pathname, options) {
  const res = await fetch(BASE + pathname, Object.assign({
    headers: Object.assign({ "Content-Type": "application/json" }, cookie ? { Cookie: cookie } : {})
  }, options));
  const set = res.headers.get("set-cookie");
  if (set) cookie = set.split(";")[0];
  let body = null;
  try { body = await res.json(); } catch (e) { body = null; }
  return { status: res.status, body };
}

(async () => {
  await new Promise((r) => setTimeout(r, 500));
  const out = {};

  out.health = (await call("/api/health")).status;
  out.meAnon = (await call("/api/auth/me")).body;
  out.briefsAnon = (await call("/api/briefs")).status;
  out.shortPass = (await call("/api/auth/signup", { method: "POST", body: JSON.stringify({ email: "a@b.in", password: "123" }) })).status;
  out.badEmail = (await call("/api/auth/signup", { method: "POST", body: JSON.stringify({ email: "nope", password: "password123" }) })).status;

  const su = await call("/api/auth/signup", { method: "POST", body: JSON.stringify({ name: "Raj", email: "raj@studio.in", password: "password123" }) });
  out.signup = su.status;
  out.me = (await call("/api/auth/me")).body;

  out.dupe = (await call("/api/auth/signup", { method: "POST", body: JSON.stringify({ email: "raj@studio.in", password: "password123" }) })).status;

  const save = await call("/api/briefs", { method: "POST", body: JSON.stringify({
    text: "Need a website. Modern look, ASAP, budget flexible.",
    pack: "web", rate: 1200, edits: {}, confirmed: 1, open: 8
  }) });
  out.save = save.status;
  const id = save.body && save.body.brief ? save.body.brief.id : null;
  out.savedTitle = save.body && save.body.brief ? save.body.brief.title : null;

  out.list = (await call("/api/briefs")).body.briefs.length;
  out.getOne = (await call("/api/briefs/" + id)).body.brief.text.slice(0, 12);

  out.logout = (await call("/api/auth/logout", { method: "POST" })).status;
  out.meAfter = (await call("/api/auth/me")).body.user;
  out.briefsAfter = (await call("/api/briefs")).status;

  const li = await call("/api/auth/login", { method: "POST", body: JSON.stringify({ email: "raj@studio.in", password: "password123" }) });
  out.login = li.status;
  out.wrongPass = (await call("/api/auth/login", { method: "POST", body: JSON.stringify({ email: "raj@studio.in", password: "wrongpass" }) })).status;
  out.del = (await call("/api/briefs/" + id, { method: "DELETE" })).status;
  out.listAfter = (await call("/api/briefs")).body.briefs.length;

  console.log(JSON.stringify(out, null, 1));
  fs.rmSync(DIR, { recursive: true, force: true });
  process.exit(0);
})();
