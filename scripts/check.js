/* House rules, checked on every build. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
let failures = [];

function read(p) { return fs.readFileSync(p, "utf8"); }
function walk(dir, out) {
  out = out || [];
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).forEach((d) => {
    if (d.name === "node_modules" || d.name === "dist") return;
    const p = path.join(dir, d.name);
    if (d.isDirectory()) walk(p, out);
    else out.push(p);
  });
  return out;
}

const files = [].concat(walk(path.join(ROOT, "src")), walk(path.join(ROOT, "public")), walk(path.join(ROOT, "server")));
const textFiles = files.filter((f) => /\.(html|css|js|jsx|svg|txt|xml)$/.test(f));

/* 1. no em dashes or en dashes in anything the reader sees */
textFiles.forEach((f) => {
  if (/[\u2014\u2013]/.test(read(f))) failures.push(`${path.relative(ROOT, f)}: contains an em or en dash`);
});

/* 2. no purple, no gradient, no pill buttons */
const css = read(path.join(ROOT, "src", "styles.css"));
["#8b5cf6", "#a855f7", "#7c3aed", "#9333ea", "#6366f1"].forEach((hex) => {
  if (css.toLowerCase().includes(hex)) failures.push(`styles.css: purple hex ${hex}`);
});
const cssNoMask = css.replace(/mask-image[^;]*;/g, "");
if (/linear-gradient|radial-gradient/.test(cssNoMask)) failures.push("styles.css: a gradient is used");
css.split("}").forEach((rule) => {
  const sel = rule.split("{")[0];
  if (/(^|\n|,)\s*(button|\.btn)/.test(sel) && /border-radius:\s*(999|100px|50%)/.test(rule)) {
    failures.push("styles.css: a button uses a pill radius");
  }
});

/* 3. no emoji in the interface */
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
textFiles.forEach((f) => { if (emoji.test(read(f))) failures.push(`${path.relative(ROOT, f)}: contains an emoji`); });

/* 4. no claim of being made with AI */
textFiles.forEach((f) => {
  const body = read(f).toLowerCase();
  ["made with ai", "built with ai", "powered by ai", "ai generated", "chatgpt"].forEach((t) => {
    if (body.includes(t)) failures.push(`${path.relative(ROOT, f)}: contains "${t}"`);
  });
});

/* 5. required files */
["index.html", "vite.config.mjs", "README.md", "LICENSE"].forEach((f) => {
  if (!fs.existsSync(path.join(ROOT, f))) failures.push(`missing ${f}`);
});
["assets/favicon.svg", "js/engine.js", "js/tests.js", "robots.txt", "sitemap.xml"].forEach((f) => {
  if (!fs.existsSync(path.join(ROOT, "public", f))) failures.push(`missing public/${f}`);
});

/* 6. every page is routed */
const app = read(path.join(ROOT, "src", "App.jsx"));
["Home", "Review", "HowItWorks", "Packs", "About", "Privacy", "Terms"].forEach((p) => {
  if (!app.includes(p)) failures.push(`App.jsx: page ${p} is not routed`);
  if (!fs.existsSync(path.join(ROOT, "src", "pages", p + ".jsx"))) failures.push(`missing src/pages/${p}.jsx`);
});

console.log("BriefReady checks");
console.log("-----------------");
if (failures.length) {
  failures.forEach((f) => console.log("FAIL  " + f));
  console.log(`\n${failures.length} problem(s)`);
  process.exit(1);
}
console.log(`ok  ${textFiles.length} files checked`);
console.log("ok  no em dashes, no purple, no gradients, no pills, no emoji, no AI badge");
console.log("ok  all seven routes present");
