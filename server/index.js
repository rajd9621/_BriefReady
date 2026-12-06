/* BriefReady server
 * Node http only, no runtime dependencies.
 *
 *   GET  /                  the built app, client routes fall back here
 *   GET  /api/health        liveness
 *   POST /api/review        run the engine on the server
 *   POST /api/auth/signup   create an account
 *   POST /api/auth/login    start a session
 *   POST /api/auth/logout   end it
 *   GET  /api/auth/me       who is signed in
 *   GET  /api/briefs        the signed in user's history
 *   POST /api/briefs        save or update a brief
 *   GET  /api/briefs/:id    one brief, with its text
 *   DELETE /api/briefs/:id  remove one
 *   GET  /api/admin/overview read-only demo overview (counts only)
 *
 * Request bodies are never logged. Only method, path, status and timing are.
 */
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");

const Engine = require("../public/js/engine.js");
const Store = require("./lib/store.js");
const Auth = require("./lib/auth.js");
const Limiter = require("./lib/ratelimit.js");

const PORT = Number(process.env.PORT || 8080);
const ROOT = path.join(__dirname, "..", "dist");
const MAX_BODY = 128 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".webp": "image/webp"
};

const SECURITY = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' blob: 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: blob:; connect-src 'self' blob:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "geolocation=(), camera=(), microphone=()",
  "Cross-Origin-Opener-Policy": "same-origin"
};

function send(res, status, body, type, extra) {
  const headers = Object.assign({ "Content-Type": type || "text/plain; charset=utf-8" }, SECURITY, extra || {});
  res.writeHead(status, headers);
  res.end(body);
}
function sendJSON(res, status, obj, extra) {
  send(res, status, JSON.stringify(obj), "application/json; charset=utf-8", extra);
}

function fileFor(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const rel = clean === "/" ? "index.html" : clean.replace(/^\/+/, "");
  const full = path.join(ROOT, rel);
  if (!full.startsWith(ROOT)) return null;
  return full;
}

function serve(res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return serve(res, path.join(ROOT, "index.html"));
    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    const cache = ext === ".html" ? "no-cache" : "public, max-age=3600";
    res.writeHead(200, Object.assign({ "Content-Type": type, "Cache-Control": cache }, SECURITY));
    fs.createReadStream(file).pipe(res);
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error("too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function jsonBody(req, res) {
  let raw;
  try { raw = await readBody(req); }
  catch (e) { sendJSON(res, 413, { error: "That is too large." }); return null; }
  try { return JSON.parse(raw || "{}"); }
  catch (e) { sendJSON(res, 400, { error: "Body must be JSON." }); return null; }
}

function ipOf(req) {
  return (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "unknown";
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;                       // same origin form posts and curl
  try {
    // Compare hostname only, not port: the Vite dev server (e.g. localhost:5173)
    // proxies /api to this server (e.g. localhost:8080), so the Origin port
    // differs even though it is the same machine. localhost and 127.0.0.1
    // are the same machine too. This was rejecting sign-up/sign-in with
    // "Origin not allowed." when run via `npm run dev`.
    const norm = (h) => (h === "127.0.0.1" ? "localhost" : h.toLowerCase());
    const originHost = norm(new URL(origin).hostname);
    const reqHost = norm((req.headers.host || "").split(":")[0]);
    return originHost === reqHost;
  } catch (e) { return false; }
}

function currentUser(req) {
  const cookies = Auth.parseCookies(req.headers.cookie);
  const session = Store.getSession(cookies[Auth.COOKIE]);
  if (!session) return null;
  const user = Store.findUserById(session.userId);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, token: cookies[Auth.COOKIE] };
}

function publicUser(u) { return u ? { id: u.id, email: u.email, name: u.name } : null; }

const started = Date.now();

const server = http.createServer(async (req, res) => {
  const t0 = Date.now();
  const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
  const ip = ipOf(req);

  res.on("finish", () => console.log(req.method + " " + url.pathname + " " + res.statusCode + " " + (Date.now() - t0) + "ms"));

  const p = url.pathname;

  if (req.method === "GET" && p === "/api/health") {
    return sendJSON(res, 200, {
      ok: true,
      version: Engine.VERSION,
      uptimeSeconds: Math.round((Date.now() - started) / 1000),
      packs: Object.keys(Engine.PACKS)
    });
  }

  /* ---------------------------------------------------------------- review */
  if (req.method === "POST" && p === "/api/review") {
    if (!Limiter.hit("review:" + ip, 60, 60000)) return sendJSON(res, 429, { error: "Too many requests. Wait a minute." });
    if (!sameOrigin(req)) return sendJSON(res, 403, { error: "Origin not allowed." });
    const payload = await jsonBody(req, res);
    if (!payload) return;
    const text = typeof payload.text === "string" ? payload.text : "";
    if (!text.trim()) return sendJSON(res, 400, { error: "Nothing to review." });
    const pack = Engine.PACKS[payload.pack] ? payload.pack : "web";
    const rate = Number(payload.rate) > 0 ? Number(payload.rate) : 1200;
    try {
      const result = Engine.analyse(text, pack, rate);
      return sendJSON(res, 200, {
        pack: result.pack, version: result.version, fields: result.fields,
        ledger: result.ledger, risk: result.risk, questions: Engine.questions(result)
      });
    } catch (e) {
      return sendJSON(res, 500, { error: "The review could not be completed." });
    }
  }

  /* ---------------------------------------------------------------- auth */
  if (req.method === "POST" && p === "/api/auth/signup") {
    if (!Limiter.hit("signup:" + ip, 10, 600000)) return sendJSON(res, 429, { error: "Too many attempts. Try again later." });
    if (!sameOrigin(req)) return sendJSON(res, 403, { error: "Origin not allowed." });
    const body = await jsonBody(req, res);
    if (!body) return;

    const email = String(body.email || "").trim();
    const name = String(body.name || "").trim().slice(0, 60);
    const password = String(body.password || "");

    if (!Auth.validEmail(email)) return sendJSON(res, 400, { error: "That email address does not look right." });
    if (!Auth.validPassword(password)) return sendJSON(res, 400, { error: "Use at least 8 characters for the password." });
    if (Store.findUserByEmail(email)) return sendJSON(res, 409, { error: "An account with that email already exists." });

    const { salt, hash } = Auth.hashPassword(password);
    const user = Store.createUser({ email, name: name || email.split("@")[0], salt, hash });
    const session = Store.createSession(user.id);
    return sendJSON(res, 201, { user: publicUser(user) }, {
      "Set-Cookie": Auth.sessionCookie(session.token, Store.SESSION_DAYS * 24 * 3600)
    });
  }

  if (req.method === "POST" && p === "/api/auth/login") {
    if (!Limiter.hit("login:" + ip, 20, 600000)) return sendJSON(res, 429, { error: "Too many attempts. Try again later." });
    if (!sameOrigin(req)) return sendJSON(res, 403, { error: "Origin not allowed." });
    const body = await jsonBody(req, res);
    if (!body) return;

    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const user = Store.findUserByEmail(email);
    const ok = user && Auth.verifyPassword(password, user.salt, user.hash);
    if (!ok) return sendJSON(res, 401, { error: "That email and password do not match." });

    const session = Store.createSession(user.id);
    return sendJSON(res, 200, { user: publicUser(user) }, {
      "Set-Cookie": Auth.sessionCookie(session.token, Store.SESSION_DAYS * 24 * 3600)
    });
  }

  if (req.method === "POST" && p === "/api/auth/logout") {
    const u = currentUser(req);
    if (u) Store.deleteSession(u.token);
    return sendJSON(res, 200, { ok: true }, { "Set-Cookie": Auth.clearCookie() });
  }

  if (req.method === "GET" && p === "/api/auth/me") {
    return sendJSON(res, 200, { user: publicUser(currentUser(req)) });
  }

  /* ---------------------------------------------------------------- admin demo */
  if (req.method === "GET" && p === "/api/admin/overview") {
    if (!Limiter.hit("admin:" + ip, 30, 60000)) return sendJSON(res, 429, { error: "Too many requests. Wait a minute." });
    return sendJSON(res, 200, Store.overview());
  }

  /* ---------------------------------------------------------------- history */
  if (p === "/api/briefs" || p.startsWith("/api/briefs/")) {
    const user = currentUser(req);
    if (!user) return sendJSON(res, 401, { error: "Sign in to use your history." });

    if (req.method === "GET" && p === "/api/briefs") {
      return sendJSON(res, 200, { briefs: Store.listBriefs(user.id) });
    }

    if (req.method === "POST" && p === "/api/briefs") {
      const body = await jsonBody(req, res);
      if (!body) return;
      if (typeof body.text !== "string" || !body.text.trim()) return sendJSON(res, 400, { error: "Nothing to save." });
      if (body.text.length > 40000) return sendJSON(res, 413, { error: "That request is too large to save." });

      const title = String(body.title || "").trim().slice(0, 80) ||
        body.text.trim().split(/[\n.]/)[0].slice(0, 60) || "Untitled brief";
      const brief = Store.saveBrief(user.id, {
        id: body.id, title,
        text: body.text,
        pack: Engine.PACKS[body.pack] ? body.pack : "web",
        rate: Number(body.rate) > 0 ? Number(body.rate) : 1200,
        edits: body.edits && typeof body.edits === "object" ? body.edits : {},
        confirmed: Number(body.confirmed) || 0,
        open: Number(body.open) || 0,
        clarity: Number(body.clarity) >= 0 && Number(body.clarity) <= 100 ? Math.round(Number(body.clarity)) : null,
        versions: Number(body.versions) >= 1 ? Math.round(Number(body.versions)) : 1,
        words: body.text.trim() ? body.text.trim().split(/\s+/).length : 0
      });
      return sendJSON(res, 201, { brief });
    }

    const id = p.replace("/api/briefs/", "");
    if (req.method === "GET" && id) {
      const brief = Store.getBrief(user.id, id);
      if (!brief) return sendJSON(res, 404, { error: "Not found." });
      return sendJSON(res, 200, { brief });
    }
    if (req.method === "DELETE" && id) {
      const removed = Store.deleteBrief(user.id, id);
      if (!removed) return sendJSON(res, 404, { error: "Not found." });
      return sendJSON(res, 200, { ok: true });
    }
    return sendJSON(res, 405, { error: "Method not allowed." });
  }

  /* ---------------------------------------------------------------- static */
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method not allowed");
  const file = fileFor(p);
  if (!file) return send(res, 403, "Forbidden");
  return serve(res, file);
});

server.listen(PORT, () => {
  console.log("BriefReady on http://localhost:" + PORT);
  console.log("engine " + Engine.VERSION + ", " + Object.keys(Engine.PACKS).length + " packs, root " + ROOT);
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 4000);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
