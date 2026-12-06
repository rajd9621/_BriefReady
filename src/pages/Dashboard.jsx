import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { messageFor } from "../components/Questions.jsx";
import { buildZip, downloadBlob } from "../lib/zip.js";
import {
  getSettings, getDrafts, deleteDraft, getTemplates, saveTemplate,
  deleteTemplate, newTemplateId, getClientNames, setClientName,
  getMarkedReplied, markReplied, TONE_LABEL
} from "../lib/member.js";

const PACK_LABEL = { web: "Web or app", design: "Design or brand", content: "Content or SEO", video: "Video" };
const PACKS = ["web", "design", "content", "video"];

function when(iso) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return Math.floor(diff / 60) + " min ago";
  if (diff < 86400) return Math.floor(diff / 3600) + " h ago";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function daysAgo(iso) {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
}
function clarityOf(b) {
  if (typeof b.clarity === "number") return b.clarity;
  const total = (b.confirmed || 0) + (b.open || 0);
  return total ? Math.round((100 * (b.confirmed || 0)) / total) : null;
}
function briefMarkdown(b) {
  const lines = [];
  lines.push("# " + b.title, "");
  lines.push("Pack: " + (PACK_LABEL[b.pack] || b.pack) + "  ");
  lines.push("Saved: " + new Date(b.updatedAt).toLocaleString("en-IN") + "  ");
  lines.push("Confirmed: " + b.confirmed + "  Open: " + b.open + "  Words: " + b.words, "");
  lines.push("## Request", "");
  lines.push(b.text || "");
  return lines.join("\n");
}
function safeName(title, i) {
  const base = (title || "brief").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "brief";
  return String(i + 1).padStart(2, "0") + "-" + base + ".md";
}

export default function Dashboard() {
  const { user, loading, apiOk } = useAuth();
  const navigate = useNavigate();
  const [briefs, setBriefs] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [clientNames, setClientNames] = useState({});
  const [replied, setReplied] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [tplName, setTplName] = useState("");
  const [tplPack, setTplPack] = useState("web");
  const [tplRate, setTplRate] = useState(1200);
  const [tplTone, setTplTone] = useState("formal");
  const [tplQuestions, setTplQuestions] = useState("");
  const [tplSaved, setTplSaved] = useState("");

  const uid = user ? user.id : null;

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetch("/api/briefs", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { if (alive) setBriefs(d.briefs || []); })
      .catch(() => { if (alive) setError("Could not load your briefs."); });
    setDrafts(getDrafts(user.id));
    setTemplates(getTemplates(user.id));
    setClientNames(getClientNames(user.id));
    setReplied(getMarkedReplied(user.id));
    const s = getSettings(user.id);
    setTplRate(s.rate);
    setTplTone(s.tone);
    return () => { alive = false; };
  }, [user]);

  function say(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  const stats = useMemo(() => {
    if (!briefs) return null;
    const withClarity = briefs.map(clarityOf).filter((c) => typeof c === "number");
    return {
      total: briefs.length,
      avgClarity: withClarity.length ? Math.round(withClarity.reduce((a, c) => a + c, 0) / withClarity.length) : null,
      v2: briefs.filter((b) => (b.versions || 1) > 1).length,
      open: briefs.reduce((a, b) => a + (b.open || 0), 0)
    };
  }, [briefs]);

  const reminders = useMemo(() => {
    if (!briefs) return [];
    return briefs.filter((b) => (b.open || 0) > 0 && (b.versions || 1) <= 1 && !replied.includes(b.id));
  }, [briefs, replied]);

  const clients = useMemo(() => {
    if (!briefs) return [];
    const groups = {};
    briefs.forEach((b) => {
      const name = clientNames[b.id] || "Not named yet";
      if (!groups[name]) groups[name] = [];
      groups[name].push(b);
    });
    const q = search.trim().toLowerCase();
    return Object.keys(groups).sort().map((name) => ({
      name,
      briefs: groups[name].filter((b) => !q || name.toLowerCase().includes(q) || (b.title || "").toLowerCase().includes(q))
    })).filter((g) => g.briefs.length > 0);
  }, [briefs, clientNames, search]);

  function copy(text, label) {
    const done = () => say(label + " copied");
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => say("Select the text and copy it manually"));
    } else done();
  }

  async function copyFollowUp(b) {
    try {
      const res = await fetch("/api/briefs/" + b.id, { credentials: "same-origin" });
      const d = await res.json();
      if (!res.ok || !d.brief) throw new Error("Could not open that brief.");
      const r = window.BriefEngine.analyse(d.brief.text, d.brief.pack, d.brief.rate);
      const qs = window.BriefEngine.questions(r);
      const tone = getSettings(uid).tone;
      const msg = messageFor(qs, tone);
      const head = "Hi, following up on the " + d.brief.title + " brief. ";
      copy(head + "\n\n" + msg, "Follow-up");
    } catch (e) {
      say(e.message || "Could not build the follow-up.");
    }
  }

  function markAsReplied(b) {
    markReplied(uid, b.id);
    setReplied((prev) => [...prev, b.id]);
    say("Marked as replied.");
  }

  function openDraft(d) {
    try { sessionStorage.setItem("br-apply-draft", JSON.stringify(d)); } catch (e) {}
    navigate("/review");
  }
  function removeDraft(id) {
    deleteDraft(uid, id);
    setDrafts(getDrafts(uid));
  }
  function useTemplate(t) {
    try { sessionStorage.setItem("br-apply-template", JSON.stringify(t)); } catch (e) {}
    navigate("/review");
  }
  function removeTemplate(id) {
    deleteTemplate(uid, id);
    setTemplates(getTemplates(uid));
  }
  function createTemplate(e) {
    e.preventDefault();
    if (!tplName.trim()) { setTplSaved("Give the template a name first."); return; }
    const t = {
      id: newTemplateId(),
      name: tplName.trim().slice(0, 60),
      pack: tplPack,
      rate: Number(tplRate) > 0 ? Number(tplRate) : 1200,
      tone: tplTone,
      questions: tplQuestions.split("\n").map((q) => q.trim()).filter(Boolean).slice(0, 12)
    };
    saveTemplate(uid, t);
    setTemplates(getTemplates(uid));
    setTplName("");
    setTplQuestions("");
    setTplSaved("Template saved.");
  }
  function renameClient(briefId, name) {
    setClientName(uid, briefId, name);
    setClientNames(getClientNames(uid));
  }

  async function fetchAllBriefs() {
    const out = [];
    for (const b of briefs || []) {
      const res = await fetch("/api/briefs/" + b.id, { credentials: "same-origin" });
      const d = await res.json();
      if (res.ok && d.brief) out.push(d.brief);
    }
    return out;
  }

  async function exportPdf() {
    if (!briefs || !briefs.length) return;
    setExporting(true);
    try {
      const full = await fetchAllBriefs();
      const w = window.open("", "_blank");
      if (!w) { say("Allow pop-ups to print the PDF."); return; }
      const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const body = full.map((b) => (
        "<section style=\"page-break-after: always;\"><h1>" + esc(b.title) + "</h1>" +
        "<p>" + esc(PACK_LABEL[b.pack] || b.pack) + " · " + b.confirmed + " confirmed · " + b.open + " open · " +
        new Date(b.updatedAt).toLocaleDateString("en-IN") + "</p>" +
        "<h2>Request</h2><pre style=\"white-space: pre-wrap; font-family: inherit;\">" + esc(b.text) + "</pre></section>"
      )).join("");
      w.document.write("<!doctype html><html><head><title>BriefReady briefs</title><style>body{font-family: system-ui, sans-serif; color: #111;} h1{font-size: 20px;} h2{font-size: 14px; margin-top: 24px;}</style></head><body>" + body + "</body></html>");
      w.document.close();
      w.focus();
      setTimeout(() => { try { w.print(); } catch (e) {} }, 400);
      say("Print window opened. Choose Save as PDF.");
    } finally {
      setExporting(false);
    }
  }

  async function exportZip() {
    if (!briefs || !briefs.length) return;
    setExporting(true);
    try {
      const full = await fetchAllBriefs();
      const files = full.map((b, i) => ({ name: safeName(b.title, i), content: briefMarkdown(b) }));
      downloadBlob(buildZip(files), "briefready-briefs.zip");
      say("Downloaded " + files.length + " briefs as a ZIP.");
    } catch (e) {
      say("Could not build the ZIP. Try again.");
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return <section className="wrap page-head"><h1>One moment</h1></section>;
  }
  if (!apiOk) {
    return (
      <section className="wrap page-head">
        <h1>Dashboard needs the BriefReady server</h1>
        <p>This copy is running as a static site, so accounts are switched off. The review page works in full.</p>
        <p style={{ marginTop: 22 }}><Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review without an account</Link></p>
      </section>
    );
  }
  if (!user) {
    return (
      <section className="wrap page-head">
        <h1>Your dashboard needs an account</h1>
        <p>Stats, drafts, clients, templates and reminders are kept against your account. The review page still works without signing in.</p>
        <div className="cta-row">
          <Link className="btn primary" to="/login" style={{ textDecoration: "none" }}>Sign in</Link>
          <Link className="btn" to="/review" style={{ textDecoration: "none" }}>Review without an account</Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Dashboard</h1>
          <p>Signed in as {user.name}. Everything here comes from your own saved briefs, drafts and templates.</p>
          <div className="cta-row">
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review a new request</Link>
            <Link className="btn" to="/history" style={{ textDecoration: "none" }}>My briefs</Link>
            <Link className="btn" to="/settings" style={{ textDecoration: "none" }}>Profile and settings</Link>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        {error && <p className="form-error">{error}</p>}

        <div className="result-stats" aria-label="Your numbers">
          <div className="stat-ok"><b>{stats ? stats.total : "…"}</b><span>briefs saved</span></div>
          <div className="stat-warn"><b>{stats && stats.avgClarity !== null ? stats.avgClarity : "-"}</b><span>average clarity</span></div>
          <div className="stat-miss"><b>{stats ? stats.v2 : "…"}</b><span>reached v2</span></div>
          <div className="stat-qs"><b>{stats ? stats.open : "…"}</b><span>open decisions</span></div>
        </div>

        <div className="dash-grid">
          <section className="card dash-card" aria-label="Reminders">
            <div className="card-head"><h2>Reminders</h2><span className="meta">{reminders.length ? reminders.length + " waiting" : ""}</span></div>
            <div className="card-body">
              {reminders.length === 0 && <p className="muted">Nobody is waiting on you. A brief shows up here when it still has open decisions and no client reply yet.</p>}
              {reminders.map((b) => (
                <div key={b.id} className="dash-row">
                  <div>
                    <p className="dash-row-title">{b.title}</p>
                    <p className="muted small">{b.open} open · waiting {daysAgo(b.updatedAt) === 0 ? "since today" : daysAgo(b.updatedAt) + " days"}</p>
                  </div>
                  <div className="dash-row-btns">
                    <button className="btn sm" type="button" onClick={() => copyFollowUp(b)}>Copy follow-up</button>
                    <Link className="btn sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>Open</Link>
                    <button className="ghost sm" type="button" onClick={() => markAsReplied(b)}>Mark replied</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card dash-card" aria-label="Drafts">
            <div className="card-head"><h2>Drafts</h2><span className="meta">{drafts.length ? drafts.length + " saved" : ""}</span></div>
            <div className="card-body">
              {drafts.length === 0 && <p className="muted">No drafts yet. On the Review page, press Save draft and the unfinished request waits here.</p>}
              {drafts.map((d) => (
                <div key={d.id} className="dash-row">
                  <div>
                    <p className="dash-row-title">{(d.text || "").split("\n")[0].slice(0, 80) || "Untitled draft"}</p>
                    <p className="muted small">{PACK_LABEL[d.pack] || d.pack} · saved {when(d.updatedAt)}</p>
                  </div>
                  <div className="dash-row-btns">
                    <button className="btn sm primary" type="button" onClick={() => openDraft(d)}>Continue</button>
                    <button className="ghost sm" type="button" onClick={() => removeDraft(d.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="card dash-card" aria-label="Clients" style={{ marginTop: 18 }}>
          <div className="card-head"><h2>Clients</h2><span className="meta">{briefs ? briefs.length + " briefs" : ""}</span></div>
          <div className="card-body">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by client or brief title"
              aria-label="Search clients"
              className="dash-search"
            />
            {briefs && briefs.length === 0 && <p className="muted">No briefs saved yet, so no clients to list. Save a brief and it appears here.</p>}
            {clients.map((g) => (
              <div key={g.name} className="client-group">
                <h3>{g.name} <span className="muted">· {g.briefs.length} brief{g.briefs.length === 1 ? "" : "s"}</span></h3>
                {g.briefs.map((b) => (
                  <div key={b.id} className="dash-row">
                    <div>
                      <p className="dash-row-title">{b.title}</p>
                      <p className="muted small">{PACK_LABEL[b.pack] || b.pack} · {when(b.updatedAt)} · {b.confirmed} confirmed · {b.open} open</p>
                    </div>
                    <div className="dash-row-btns">
                      <input
                        type="text"
                        aria-label={"Client name for " + b.title}
                        placeholder="Name this client"
                        defaultValue={clientNames[b.id] || ""}
                        onBlur={(e) => renameClient(b.id, e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                        className="client-name-input"
                      />
                      <Link className="btn sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>Open</Link>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            {briefs && briefs.length > 0 && clients.length === 0 && <p className="muted">Nothing matches that search.</p>}
          </div>
        </section>

        <section className="card dash-card" aria-label="My templates" style={{ marginTop: 18 }}>
          <div className="card-head"><h2>My templates</h2><span className="meta">{templates.length ? templates.length + " saved" : ""}</span></div>
          <div className="card-body">
            <form onSubmit={createTemplate} className="tpl-form">
              <div>
                <label className="mini" htmlFor="tpl-name">Template name</label>
                <input id="tpl-name" type="text" value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="e.g. Website starter" />
              </div>
              <div>
                <label className="mini" htmlFor="tpl-pack">Kind of work</label>
                <select id="tpl-pack" value={tplPack} onChange={(e) => setTplPack(e.target.value)}>
                  {PACKS.map((p) => <option key={p} value={p}>{PACK_LABEL[p]}</option>)}
                </select>
              </div>
              <div>
                <label className="mini" htmlFor="tpl-rate">Hourly rate</label>
                <input id="tpl-rate" type="number" min="100" max="20000" step="100" value={tplRate} onChange={(e) => setTplRate(Number(e.target.value) || 1200)} />
              </div>
              <div>
                <label className="mini" htmlFor="tpl-tone">Default tone</label>
                <select id="tpl-tone" value={tplTone} onChange={(e) => setTplTone(e.target.value)}>
                  {Object.keys(TONE_LABEL).map((t) => <option key={t} value={t}>{TONE_LABEL[t]}</option>)}
                </select>
              </div>
              <div className="tpl-qs">
                <label className="mini" htmlFor="tpl-questions">Extra questions, one per line (optional)</label>
                <textarea id="tpl-questions" value={tplQuestions} onChange={(e) => setTplQuestions(e.target.value)} placeholder="e.g. Who will host the site after launch?" rows="2" />
              </div>
              <button className="btn primary sm" type="submit">Save template</button>
            </form>
            {tplSaved && <p className="small" role="status" style={{ marginTop: 10 }}>{tplSaved}</p>}
            <div style={{ marginTop: 14 }}>
              {templates.length === 0 && <p className="muted">No templates yet. Save one above and it opens the Review page with its pack, rate, tone and extra questions already set.</p>}
              {templates.map((t) => (
                <div key={t.id} className="dash-row">
                  <div>
                    <p className="dash-row-title">{t.name}</p>
                    <p className="muted small">{PACK_LABEL[t.pack] || t.pack} · {TONE_LABEL[t.tone] || t.tone}{t.questions && t.questions.length ? " · " + t.questions.length + " extra question" + (t.questions.length === 1 ? "" : "s") : ""}</p>
                  </div>
                  <div className="dash-row-btns">
                    <button className="btn sm primary" type="button" onClick={() => useTemplate(t)}>Use template</button>
                    <button className="ghost sm" type="button" onClick={() => removeTemplate(t.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card dash-card" aria-label="Export all" style={{ marginTop: 18 }}>
          <div className="card-head"><h2>Export all</h2></div>
          <div className="card-body">
            <p className="muted">Download every saved brief together. PDF opens a print window, pick Save as PDF there. ZIP downloads one file per brief.</p>
            <div className="cta-row" style={{ marginTop: 12 }}>
              <button className="btn primary" type="button" disabled={!briefs || !briefs.length || exporting} onClick={exportPdf}>Download all as PDF</button>
              <button className="btn" type="button" disabled={!briefs || !briefs.length || exporting} onClick={exportZip}>Download all as ZIP</button>
              {briefs && briefs.length === 0 && <span className="muted small">Save a brief first.</span>}
            </div>
          </div>
        </section>
      </section>

      <div className={"toast" + (toast ? " show" : "")} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
