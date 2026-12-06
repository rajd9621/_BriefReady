/* A small JSON store. One file, atomic writes, no dependencies.
 * Enough for a project of this size, and easy to inspect. */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const DIR = process.env.DATA_DIR || path.join(__dirname, "..", "..", "data");
const FILE = path.join(DIR, "db.json");
const EMPTY = { users: [], sessions: [], briefs: [] };

let db = null;
let writing = false;
let pending = false;

function ensureDir() {
  if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });
}

function load() {
  if (db) return db;
  ensureDir();
  if (!fs.existsSync(FILE)) {
    db = JSON.parse(JSON.stringify(EMPTY));
    return db;
  }
  try {
    db = JSON.parse(fs.readFileSync(FILE, "utf8"));
    db.users = db.users || [];
    db.sessions = db.sessions || [];
    db.briefs = db.briefs || [];
  } catch (e) {
    db = JSON.parse(JSON.stringify(EMPTY));
  }
  return db;
}

function flush() {
  if (writing) { pending = true; return; }
  writing = true;
  const body = JSON.stringify(load(), null, 2);
  const tmp = FILE + ".tmp";
  try {
    fs.writeFileSync(tmp, body);
    fs.renameSync(tmp, FILE);
  } catch (e) {
    console.error("store: write failed");
  }
  writing = false;
  if (pending) { pending = false; flush(); }
}

function id() { return crypto.randomBytes(12).toString("hex"); }
function now() { return new Date().toISOString(); }

/* users */
function createUser({ email, name, salt, hash }) {
  const d = load();
  const user = { id: id(), email: email.toLowerCase(), name, salt, hash, createdAt: now() };
  d.users.push(user);
  flush();
  return user;
}
function findUserByEmail(email) {
  return load().users.find((u) => u.email === String(email).toLowerCase()) || null;
}
function findUserById(uid) {
  return load().users.find((u) => u.id === uid) || null;
}

/* sessions */
const SESSION_DAYS = 14;
function createSession(userId) {
  const d = load();
  const token = crypto.randomBytes(24).toString("hex");
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  d.sessions.push({ token, userId, expiresAt });
  d.sessions = d.sessions.filter((s) => s.expiresAt > Date.now());
  flush();
  return { token, expiresAt };
}
function getSession(token) {
  if (!token) return null;
  const s = load().sessions.find((x) => x.token === token);
  if (!s || s.expiresAt < Date.now()) return null;
  return s;
}
function deleteSession(token) {
  const d = load();
  d.sessions = d.sessions.filter((s) => s.token !== token);
  flush();
}

/* briefs */
function listBriefs(userId) {
  return load().briefs
    .filter((b) => b.userId === userId)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .map((b) => ({
      id: b.id, title: b.title, pack: b.pack, rate: b.rate,
      createdAt: b.createdAt, updatedAt: b.updatedAt,
      confirmed: b.confirmed, open: b.open, words: b.words,
      clarity: typeof b.clarity === "number" ? b.clarity : null,
      versions: typeof b.versions === "number" ? b.versions : 1
    }));
}
function getBrief(userId, briefId) {
  const b = load().briefs.find((x) => x.id === briefId && x.userId === userId);
  return b || null;
}
function saveBrief(userId, payload) {
  const d = load();
  const existing = payload.id ? d.briefs.find((x) => x.id === payload.id && x.userId === userId) : null;
  if (existing) {
    Object.assign(existing, {
      title: payload.title, text: payload.text, pack: payload.pack,
      rate: payload.rate, edits: payload.edits || {}, updatedAt: now(),
      confirmed: payload.confirmed, open: payload.open, words: payload.words,
      clarity: payload.clarity, versions: payload.versions
    });
    flush();
    return existing;
  }
  const brief = {
    id: id(), userId,
    title: payload.title, text: payload.text, pack: payload.pack, rate: payload.rate,
    edits: payload.edits || {}, confirmed: payload.confirmed, open: payload.open,
    words: payload.words, clarity: payload.clarity, versions: payload.versions,
    createdAt: now(), updatedAt: now()
  };
  d.briefs.push(brief);
  flush();
  return brief;
}
function deleteBrief(userId, briefId) {
  const d = load();
  const before = d.briefs.length;
  d.briefs = d.briefs.filter((b) => !(b.id === briefId && b.userId === userId));
  const removed = d.briefs.length < before;
  if (removed) flush();
  return removed;
}

/* Admin demo overview: aggregate counts only. No user rows, no emails,
   no request text, only brief titles, packs and counts. */
function overview() {
  const d = load();
  const recent = d.briefs
    .slice()
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, 10)
    .map((b) => ({
      id: b.id, title: b.title, pack: b.pack,
      confirmed: b.confirmed, open: b.open, words: b.words,
      updatedAt: b.updatedAt
    }));
  return { users: d.users.length, briefs: d.briefs.length, recent };
}

module.exports = {
  createUser, findUserByEmail, findUserById,
  createSession, getSession, deleteSession,
  listBriefs, getBrief, saveBrief, deleteBrief,
  overview,
  SESSION_DAYS
};
