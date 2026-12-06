/* Runs the case suite in Node. Exits non zero if any case fails. */
"use strict";
const Engine = require("../public/js/engine.js");
const Tests = require("../public/js/tests.js");

const r = Tests.run(Engine, 1200);
const pad = (s, n) => String(s).padEnd(n);

console.log("BriefReady suite");
console.log("----------------");
r.rows.forEach((row) => {
  console.log(`${pad(row.id, 5)} ${pad(row.pack, 8)} confirmed ${pad(row.confirmed, 3)} open ${pad(row.open, 3)} ${row.ok ? "pass" : "FAIL: " + row.failures.join("; ")}`);
});
console.log("----------------");
console.log(`cases            ${r.casesPassed} of ${r.total}`);
console.log(`assertions       ${r.assertionsPassed} of ${r.assertions}`);
console.log(`field accuracy   ${r.accuracy}%`);
console.log(`quote validity   ${r.spanValidity}%`);
console.log(`false confirmed  ${r.falseConfirmed}`);
console.log(`vague recall     ${r.vagueRecall}%`);

if (r.casesPassed !== r.total) process.exit(1);
