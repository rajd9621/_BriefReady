/* In memory counters. Fine for one process. */
"use strict";

const buckets = new Map();

function hit(key, limit, windowMs) {
  const now = Date.now();
  const row = buckets.get(key) || { start: now, n: 0 };
  if (now - row.start > windowMs) { row.start = now; row.n = 0; }
  row.n += 1;
  buckets.set(key, row);
  return row.n <= limit;
}

setInterval(() => {
  const now = Date.now();
  buckets.forEach((row, key) => { if (now - row.start > 3600000) buckets.delete(key); });
}, 600000).unref();

module.exports = { hit };
