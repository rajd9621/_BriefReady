import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import RiskStrip from "../components/RiskStrip.jsx";
import RiskMeter from "../components/RiskMeter.jsx";
import ClarityRing from "../components/ClarityRing.jsx";
import Ledger from "../components/Ledger.jsx";
import SourcePane from "../components/SourcePane.jsx";
import Board from "../components/Board.jsx";
import BriefEditor, { briefText } from "../components/BriefEditor.jsx";
import Checklist, { checklistItems } from "../components/Checklist.jsx";
import Questions, { messageFor } from "../components/Questions.jsx";
import TestSuite from "../components/TestSuite.jsx";
import ReplyLoop from "../components/ReplyLoop.jsx";
import { money } from "../lib/format.js";
import { extractText, ACCEPT } from "../lib/ingest.js";
import { getSettings, saveDraft, newDraftId } from "../lib/member.js";
import { useAuth } from "../context/AuthContext.jsx";

const EXAMPLES = {
  web: "Hi, need a website for my business. Should look modern and professional. We need it live ASAP, maybe in 3-4 weeks? Budget is flexible. I'll send the photos and text later. Need a contact form and a gallery. Let me know the cost.",
  design: "Need a logo and brand identity for our cafe. Should look premium. We will send the menu and photos. Two rounds of changes are fine. Budget around 40,000. Need it before we open in March.",
  content: "Need 8 blog posts, about 1200 words each, for our website. Friendly tone. We will send the topic notes and a call recording for each. Please share your rate.",
  video: "Need a 60 second promo video for Instagram and YouTube. We have the footage from our shoot. Need 9:16 and 1:1 versions. Two rounds of edits. Budget 60000."
};

function diffVersions(before, after) {
  const resolved = [], still = [];
  after.fields.forEach((a) => {
    const b = before.fields.find((x) => x.id === a.id);
    if (!b) return;
    if (b.status !== "confirmed" && a.status === "confirmed") {
      resolved.push({ id: a.id, label: a.label, value: a.value, quote: a.quote });
    } else if (a.status !== "confirmed") {
      still.push({ id: a.id, label: a.label });
    }
  });
  return { resolved, still };
}

export default function Review() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, apiOk } = useAuth();

  const [text, setText] = useState("");
  const [pack, setPack] = useState("web");
  const [rate, setRate] = useState(1200);
  const [edits, setEdits] = useState({});
  const [versions, setVersions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [fileInfo, setFileInfo] = useState(null);
  const [ingesting, setIngesting] = useState(false);
  const [ingestError, setIngestError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [savedId, setSavedId] = useState(null);
  const [savedTitle, setSavedTitle] = useState("");
  const [savedAt, setSavedAt] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [toast, setToast] = useState("");
  const [sent, setSent] = useState(false);
  const [tone, setTone] = useState("formal");
  const [templateQuestions, setTemplateQuestions] = useState([]);
  const [listening, setListening] = useState(false);
  const [voiceInterim, setVoiceInterim] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const exampleRan = useRef(false);
  const recogRef = useRef(null);
  const wantListeningRef = useRef(false);
  const lastInterimRef = useRef("");

  const resultsRef = useRef(null);
  const fileRef = useRef(null);
  const toastTimer = useRef(null);

  const version = versions[current] || null;
  const result = version ? version.result : null;
  const questions = useMemo(
    () => {
      const base = result ? window.BriefEngine.questions(result) : [];
      const extra = templateQuestions.map((q) => ({ q, why: "Added from your template." }));
      return base.concat(extra);
    },
    [result, templateQuestions]
  );
  const clarity = result ? result.clarity : null;

  function say(msg) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  }

  /* ---------------------------------------------------------------- voice */
  /* Voice typing uses the browser Web Speech API, no server and no new
     dependency. Final words are appended to the text; words still being
     recognised show live after the text until they are final. */
  function joinVoiceParts(base, extra) {
    if (!extra) return base;
    if (!base) return extra;
    return base + (base.endsWith(" ") || base.endsWith("\n") ? "" : " ") + extra;
  }

  function stopVoice() {
    wantListeningRef.current = false;
    lastInterimRef.current = "";
    setVoiceInterim("");
    const rec = recogRef.current;
    recogRef.current = null;
    if (rec) { try { rec.stop(); } catch (e) {} }
    setListening(false);
  }

  function toggleVoice() {
    if (listening) { stopVoice(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setVoiceError("Voice typing is not supported in this browser. Please paste or type instead.");
      return;
    }
    setVoiceError("");
    let rec;
    try { rec = new SR(); } catch (e) {
      setVoiceError("Voice typing could not start in this browser. Please paste or type instead.");
      return;
    }
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = true;
    recogRef.current = rec;
    wantListeningRef.current = true;
    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) {
          const said = (r[0].transcript || "").trim();
          if (!said) continue;
          setText((prev) => {
            let base = prev;
            const li = lastInterimRef.current;
            if (li && base.endsWith(li)) base = base.slice(0, base.length - li.length).trimEnd();
            return joinVoiceParts(base.trimEnd(), said);
          });
        } else {
          interim += r[0].transcript;
        }
      }
      interim = interim.trim();
      lastInterimRef.current = interim;
      setVoiceInterim(interim);
    };
    rec.onerror = (event) => {
      const err = (event && event.error) || "";
      if (err === "not-allowed" || err === "service-not-allowed") {
        stopVoice();
        setVoiceError("Microphone access was blocked. Allow microphone access in your browser and try again.");
      } else if (err === "audio-capture") {
        stopVoice();
        setVoiceError("No microphone was found. Please check your microphone and try again.");
      } else if (err === "no-speech" || err === "aborted") {
        /* silence, or stopped by the user: keep the current state */
      } else {
        stopVoice();
        setVoiceError("Voice typing stopped unexpectedly. Please paste or type instead.");
      }
    };
    rec.onend = () => {
      setVoiceInterim("");
      lastInterimRef.current = "";
      if (wantListeningRef.current && recogRef.current === rec) {
        try { rec.start(); } catch (e) { stopVoice(); }
      } else {
        setListening(false);
      }
    };
    try {
      rec.start();
      setListening(true);
    } catch (e) {
      stopVoice();
      setVoiceError("Voice typing could not start in this browser. Please paste or type instead.");
    }
  }

  /* stop listening when the page goes away */
  useEffect(() => () => {
    wantListeningRef.current = false;
    if (recogRef.current) { try { recogRef.current.stop(); } catch (e) {} }
  }, []);

  /* a template or a draft opened from the dashboard: apply it once */
  useEffect(() => {
    let applied = false;
    try {
      const rawT = sessionStorage.getItem("br-apply-template");
      if (rawT) {
        const t = JSON.parse(rawT);
        if (t && typeof t === "object") {
          if (window.BriefEngine.PACKS[t.pack]) setPack(t.pack);
          if (typeof t.rate === "number" && t.rate > 0) setRate(t.rate);
          if (typeof t.tone === "string") setTone(t.tone);
          if (Array.isArray(t.questions)) setTemplateQuestions(t.questions.filter((q) => typeof q === "string" && q.trim()).map((q) => q.trim()));
          applied = true;
        }
        sessionStorage.removeItem("br-apply-template");
      }
      const rawD = sessionStorage.getItem("br-apply-draft");
      if (rawD) {
        const d = JSON.parse(rawD);
        if (d && typeof d === "object" && typeof d.text === "string") {
          if (window.BriefEngine.PACKS[d.pack]) setPack(d.pack);
          if (typeof d.rate === "number" && d.rate > 0) setRate(d.rate);
          if (typeof d.tone === "string") setTone(d.tone);
          setText(d.text);
          applied = true;
        }
        sessionStorage.removeItem("br-apply-draft");
      }
    } catch (e) { /* a bad stored value never blocks the page */ }
    if (applied) say("Loaded from your dashboard");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* signed-in defaults from Settings: hourly rate and message tone, only
     when nothing is loaded yet, so a saved brief is never overridden */
  useEffect(() => {
    if (!user || versions.length || params.get("id") || params.get("example")) return;
    const s = getSettings(user.id);
    setRate(s.rate);
    setTone(s.tone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /* load a saved brief, or a pack chosen from the Packs page */
  useEffect(() => {
    const id = params.get("id");
    if (!id) {
      const p = params.get("pack");
      if (p && window.BriefEngine.PACKS[p]) setPack(p);
      return;
    }
    fetch("/api/briefs/" + id, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !d.brief) return;
        const b = d.brief;
        setText(b.text);
        setPack(b.pack);
        setRate(b.rate);
        setEdits(b.edits || {});
        setSavedId(b.id);
        setSavedTitle(b.title);
        const r = window.BriefEngine.analyse(b.text, b.pack, b.rate);
        setVersions([{ id: "v1", text: b.text, result: r, edits: b.edits || {}, diff: null }]);
        setCurrent(0);
      })
      .catch(() => {});
  }, [params]);

  /* a live example from the home page: fill it in and run it */
  useEffect(() => {
    const ex = params.get("example");
    if (!ex || exampleRan.current || !window.BriefEngine) return;
    const p = window.BriefEngine.PACKS[ex] ? ex : "web";
    exampleRan.current = true;
    setPack(p);
    setText(EXAMPLES[p]);
    setScanning(true);
    setTimeout(() => {
      runWith(EXAMPLES[p], p, rate, {});
      setTimeout(() => resultsRef.current && resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }, 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  /* a share link carries the whole state in the hash */
  useEffect(() => {
    const hash = window.location.hash || "";
    if (hash.indexOf("#b=") !== 0) return;
    try {
      const raw = hash.slice(3).replace(/-/g, "+").replace(/_/g, "/");
      const pad = raw.length % 4 === 0 ? "" : "=".repeat(4 - (raw.length % 4));
      const data = JSON.parse(decodeURIComponent(escape(atob(raw + pad))));
      if (!data || typeof data.t !== "string" || !data.t.trim()) throw new Error("empty");
      const p = window.BriefEngine.PACKS[data.p] ? data.p : "web";
      const r = Number(data.r) > 0 ? Number(data.r) : 1200;
      const e = data.e && typeof data.e === "object" ? data.e : {};
      setText(data.t);
      setPack(p);
      setRate(r);
      setEdits(e);
      setVersions([{ id: "v1", text: data.t, result: window.BriefEngine.analyse(data.t, p, r), edits: e, diff: null }]);
      setCurrent(0);
      say("Opened a shared brief");
    } catch (err) {
      say("That share link could not be read. Paste the request instead.");
    }
  }, []);

  /* ---------------------------------------------------------------- files */
  async function handleFile(file) {
    if (!file) return;
    stopVoice();
    setIngestError("");
    setIngesting(true);
    try {
      const out = await extractText(file);
      const clean = (out.text || "").trim();
      if (!clean) throw new Error("That file had no readable text.");
      setText(clean);
      setSavedId(null);
      setSavedTitle("");
      setEdits({});
      setFileInfo({ name: file.name, kind: out.kind, pages: out.pages || null, confidence: out.confidence || null });
      say("Loaded " + file.name);
    } catch (err) {
      setIngestError(err.message || "Could not read that file.");
    } finally {
      setIngesting(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(f);
  }

  /* ---------------------------------------------------------------- run */
  function runWith(srcText, packId, rateVal, keepEdits) {
    const r = window.BriefEngine.analyse(srcText, packId, rateVal);
    setVersions([{ id: "v1", text: srcText, result: r, edits: keepEdits || {}, diff: null }]);
    setCurrent(0);
    setEdits(keepEdits || {});
    setSavedId(null);
    setSavedTitle("");
    setScanning(false);
  }

  function run() {
    stopVoice();
    if (!text.trim()) { say("Paste a request first"); return; }
    setScanning(true);
    setTimeout(() => {
      runWith(text, pack, rate, edits);
      setTimeout(() => resultsRef.current && resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }, 420);
  }

  /* Changing the pack re-runs the analysis on the same text: showing the
     previous pack's result under the new pack's name was stale output. */
  function handlePackChange(nextPack) {
    setPack(nextPack);
    if (!versions.length || !text.trim()) return;
    setScanning(true);
    setTimeout(() => runWith(text, nextPack, rate, edits), 420);
  }

  /* The hourly rate feeds the exposure money, so it re-runs too (debounced). */
  const rateTimer = useRef(null);
  useEffect(() => {
    if (!versions.length || !result) return;
    if (result.risk.rate === rate) return;
    clearTimeout(rateTimer.current);
    rateTimer.current = setTimeout(() => runWith(text, pack, rate, edits), 600);
    return () => clearTimeout(rateTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate]);

  function applyReply(reply) {
    const combined = version.text + "\n\nClient reply:\n" + reply;
    const next = window.BriefEngine.analyse(combined, pack, rate);
    const d = diffVersions(version.result, next);
    /* Manual edits survive the update when they still apply: an edit is
       kept when its field still carries the same value it was written
       against (confirmed, or still open). An edit whose field was settled
       by the reply with a different value is dropped, not silently kept. */
    const merged = {};
    Object.keys(edits || {}).forEach((id) => {
      const oldF = version.result.fields.find((x) => x.id === id);
      const newF = next.fields.find((x) => x.id === id);
      if (!oldF || !newF) return;
      if (newF.status === "confirmed" && oldF.status === "confirmed" && newF.value === oldF.value) merged[id] = edits[id];
      else if (newF.status !== "confirmed" && oldF.status !== "confirmed") merged[id] = edits[id];
    });
    const v = { id: "v" + (versions.length + 1), text: combined, result: next, edits: merged, diff: d };
    setVersions((prev) => [...prev, v]);
    setCurrent(versions.length);
    setEdits(merged);
    say(d.resolved.length + " decisions closed" + (Object.keys(merged).length ? " · your edits kept" : ""));
  }

  function switchVersion(i) {
    setCurrent(i);
    setEdits(versions[i].edits || {});
  }

  /* ---------------------------------------------------------------- output */
  function copy(body, label) {
    if (label === "Message") setSent(true);
    const done = () => say(label + " copied");
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(body).then(done).catch(() => legacy(body, done));
    } else legacy(body, done);
  }
  function legacy(body, done) {
    const ta = document.createElement("textarea");
    ta.value = body;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;left:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { say("Select the text and copy it manually"); }
    document.body.removeChild(ta);
  }

  function shareLink() {
    const payload = { t: text, p: pack, r: rate, e: edits };
    const json = JSON.stringify(payload);
    const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return window.location.origin + "/review#b=" + b64;
  }

  async function save() {
    if (!user) { navigate("/login"); return; }
    if (!result) return;
    try {
      const res = await fetch("/api/briefs", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: savedId || undefined,
          title: savedTitle || undefined,
          text, pack, rate, edits,
          confirmed: result.risk.confirmed,
          open: result.risk.openCount,
          clarity: result.clarity ? result.clarity.score : null,
          versions: versions.length
        })
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not save");
      setSavedId(d.brief.id);
      setSavedTitle(d.brief.title);
      setSavedAt(new Date());
      setSent(true);
      say("Saved to your history");
    } catch (err) {
      say(err.message);
    }
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const confirmedCount = result ? result.fields.filter((f) => f.status === "confirmed").length : 0;
  const unclearCount = result ? result.fields.filter((f) => f.status === "unclear").length : 0;
  const missingCount = result ? result.fields.filter((f) => f.status === "missing").length : 0;
  const wizardStep = !result ? 1 : sent ? 3 : 2;
  /* words still being recognised show live after the typed text until
     they are final; they are not part of the saved text yet */
  const interimSuffix = listening && voiceInterim
    ? (text && !text.endsWith(" ") && !text.endsWith("\n") ? " " : "") + voiceInterim
    : "";
  const shownChars = text.length + interimSuffix.length;

  function doCopyBrief() { if (result) copy(briefText(result.fields, edits), "Brief"); }
  function doCopyMessage() { if (result) copy(messageFor(questions, tone), "Message"); }
  function doPrint() {
    /* Print always works: the button opens the browser print dialog, and
       Save as PDF is one of its destinations. The print stylesheet hides
       the header, wizard, buttons and other chrome, and forces light
       colours, so only the brief prints, cleanly. */
    setTimeout(() => {
      try { window.print(); }
      catch (e) { say("Printing is not available in this browser. Copy the brief instead."); }
    }, 60);
  }
  function saveDraftNow() {
    if (!user) { navigate("/login"); return; }
    if (!text.trim()) { say("Nothing to save yet. Paste or speak a request first."); return; }
    saveDraft(user.id, { id: newDraftId(), text, pack, rate, tone, updatedAt: new Date().toISOString() });
    say("Draft saved. Find it on your dashboard.");
  }
  function clearInput() {
    stopVoice();
    setText("");
    setFileInfo(null);
    setIngestError("");
    setEdits({});
  }
  function scrollToStep(n) {
    if (n === 1) {
      const el = document.getElementById("wizard-paste");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (n === 2) {
      if (resultsRef.current) resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      const el = document.querySelector(".replyloop") || document.querySelector(".questions");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Paste the request. See what it does not say.</h1>
          <p>
            Text, a forwarded message, a PDF, a Word file or a photo of the message. Every confirmed line
            keeps the phrase it came from, and nothing is filled in for you.
          </p>
          <p className="free-note"><b>Free forever.</b> Review, questions, checklist and copy are free for everyone, no login and no limit. Sign in only to save your briefs, drafts and templates.</p>
        </div>
      </section>

      <section className="wrap wizard" aria-label="Workflow: paste, review, send">
        <div className="wizard-panel">
          <p className="wizard-label">Step-by-step wizard</p>
          <ol className="wizard-steps" style={{ "--wfill": wizardStep === 1 ? "0%" : wizardStep === 2 ? "33.4%" : "66.7%" }}>
            <li className={wizardStep >= 1 ? "on" : ""}>
              <button type="button" onClick={() => scrollToStep(1)}><b>1</b><span className="ws-name">Paste</span><span className="ws-sub">the request</span></button>
            </li>
            <li className={wizardStep >= 2 ? "on" : ""}>
              <button type="button" onClick={() => scrollToStep(2)} disabled={!result}><b>2</b><span className="ws-name">Review</span><span className="ws-sub">the split</span></button>
            </li>
            <li className={wizardStep >= 3 ? "on" : ""}>
              <button type="button" onClick={() => scrollToStep(3)} disabled={!result}><b>3</b><span className="ws-name">Send</span><span className="ws-sub">the questions</span></button>
            </li>
          </ol>
        </div>
      </section>

      <section className="wrap bench" id="wizard-paste" style={{ paddingTop: 28 }}>
        <div
          className={"card" + (dragging ? " dragging" : "")}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <div className="card-head step-head">
            <h2>
              <svg className="step-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4a3 3 0 0 1 6 0" /><path d="M9 11h6M9 15h4" /></svg>
              Step 1 &middot; Paste
            </h2>
            <span className={"step-pill" + (wizardStep === 1 ? " on" : "")}>{wizardStep === 1 ? "Active" : "Done"}</span>
            <span className="meta">{wordCount ? wordCount + " words" : ""}</span>
          </div>
          <div className="card-body">
            <div className="field field-glow">
              <textarea
                id="src"
                value={text + interimSuffix}
                onChange={(e) => {
                  let v = e.target.value;
                  if (voiceInterim && v.endsWith(voiceInterim)) v = v.slice(0, v.length - voiceInterim.length).trimEnd();
                  setText(v); setFileInfo(null);
                }}
                onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } }}
                aria-label="Paste the project request"
                placeholder="Paste the message your client sent, e.g. “Build a modern website, need it live ASAP, budget is flexible.” Or drop a PDF, Word file, text file or photo of the message here."
              />
              <button
                type="button"
                className={"mic-btn" + (listening ? " listening" : "")}
                onClick={toggleVoice}
                aria-pressed={listening}
                aria-label={listening ? "Stop voice typing" : "Start voice typing"}
                title={listening ? "Stop voice typing" : "Speak instead of typing"}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8" /></svg>
              </button>
              {scanning && <div className="scan run" aria-hidden="true" />}
              <span className="char-count" aria-hidden="true">{shownChars} characters</span>
            </div>
            {listening && (
              <p className="voice-status listening" role="status">
                <span className="voice-dot" aria-hidden="true" />
                Listening. Speak now, your words appear in the box. Tap the mic again to stop.
              </p>
            )}
            {voiceError && <p className="voice-status error" role="alert">{voiceError}</p>}

            <div className="ingest">
              <input
                ref={fileRef}
                type="file"
                accept={ACCEPT}
                onChange={(e) => { handleFile(e.target.files && e.target.files[0]); e.target.value = ""; }}
                className="file-input-hidden"
                id="file"
              />
              <label htmlFor="file" className={"btn sm" + (ingesting ? " disabled" : "")} aria-disabled={ingesting}>
                {ingesting ? "Reading the file" : "Attach a file"}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => { handleFile(e.target.files && e.target.files[0]); e.target.value = ""; }}
                className="file-input-hidden"
                id="photo"
              />
              <label htmlFor="photo" className={"btn sm" + (ingesting ? " disabled" : "")} aria-disabled={ingesting}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 15, height: 15 }}><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.5" /></svg>
                Photo to brief
              </label>
              <button
                type="button"
                className={"btn sm voice-brief-btn" + (listening ? " listening" : "")}
                onClick={toggleVoice}
                aria-pressed={listening}
                title="Speak the whole client message"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 15, height: 15 }}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8" /></svg>
                {listening ? "Listening, tap to stop" : "Voice brief"}
              </button>
              <span className="hint-inline">PDF, DOCX, TXT, or a photo. Read in your browser.</span>
              {fileInfo && (
                <span className="filechip">
                  {fileInfo.name}
                  {fileInfo.pages ? " · " + fileInfo.pages + " pages" : ""}
                  {fileInfo.kind === "image" && fileInfo.confidence ? " · OCR " + Math.round(fileInfo.confidence) + "%" : ""}
                </span>
              )}
            </div>
            {ingestError && <p className="form-error" role="alert">{ingestError}</p>}

            <div className="controls">
              <div>
                <label className="mini" htmlFor="pack">Kind of work</label>
                <select id="pack" value={pack} onChange={(e) => handlePackChange(e.target.value)}>
                  <option value="web">Web or app</option>
                  <option value="design">Design or brand</option>
                  <option value="content">Content or SEO</option>
                  <option value="video">Video</option>
                </select>
              </div>
              <div>
                <label className="mini" htmlFor="rate">Your hourly rate</label>
                <div className="rate-wrap">
                  <input id="rate" type="number" min="100" max="20000" step="100" value={rate}
                         onChange={(e) => setRate(Number(e.target.value) || 1200)} />
                  <span className="rate-out">{money(rate)}</span>
                </div>
              </div>
              <div className="grow" />
              <button className="btn sm" type="button" onClick={() => { stopVoice(); setText(EXAMPLES[pack]); setFileInfo(null); }}>Use an example</button>
            </div>
            <div className="wizard-foot">
              <p className="hint"><span>Your text and files stay in this tab.</span><span>Press Ctrl and Enter to run.</span></p>
              <div className="wizard-foot-btns">
                {user && (
                  <button className="btn sm" type="button" onClick={saveDraftNow}>Save draft</button>
                )}
                <button className="btn sm wizard-clear" type="button" onClick={clearInput}>
                  Clear
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" /></svg>
                </button>
                <button className="primary wizard-run" type="button" onClick={run}>Review the request</button>
              </div>
            </div>
          </div>
        </div>

        <aside className="card side-note">
          <h3>Three rules this tool keeps</h3>
          <ul className="usp-list">
            <li><b>Citation guard.</b> A Confirmed line must quote a phrase that is really in the request. If the quote cannot be found, the line drops to Unclear or Missing.</li>
            <li><b>Client reply loop.</b> Paste the answer back and each settled item moves up, citing the reply. Every round is kept as a version.</li>
            <li><b>Clarity score.</b> 0 to 100, weighted by what each open decision costs. Print and copy work at any score.</li>
          </ul>
        </aside>
      </section>

      {result && (
        <section className="wrap" id="results" ref={resultsRef}>
          <div className="summary">
            <ClarityRing clarity={clarity} />
            <RiskStrip risk={result.risk} confirmed={result.risk.confirmed} total={result.fields.length} language={result.language} />
          </div>

          <div className="result-stats" aria-label="Result at a glance">
            <div className="stat-ok"><b>{confirmedCount}</b><span>confirmed</span></div>
            <div className="stat-warn"><b>{unclearCount}</b><span>unclear</span></div>
            <div className="stat-miss"><b>{missingCount}</b><span>missing</span></div>
            <div className="stat-qs"><b>{questions.length}</b><span>questions to send</span></div>
          </div>

          <RiskMeter result={result} />

          <div className="export-bar">
            <div className="export-bar-copy">
              <p className="eyebrow">Export &amp; send</p>
              <p className="small muted">Print, copy or save this brief. Everything works at any score.</p>
            </div>
            <div className="export-bar-btns">
              <button className="primary" type="button" onClick={doPrint}>Print or save as PDF</button>
              <button type="button" onClick={doCopyBrief}>Copy brief</button>
              <button type="button" onClick={doCopyMessage}>Copy message</button>
              {apiOk && <button type="button" onClick={save}>{savedId ? "Update saved brief" : "Save to history"}</button>}
            </div>
          </div>

          <Ledger ledger={result.ledger} />

          <div className="split">
            <div className="split-col">
              <SourcePane text={version.text} fields={result.fields} />
              <BriefEditor
                fields={result.fields}
                edits={edits}
                onEdit={(id, value, original) => {
                  setEdits((prev) => {
                    const next = { ...prev };
                    if (value && value !== original) next[id] = value;
                    else delete next[id];
                    return next;
                  });
                }}
              />
              <Questions questions={questions} tone={tone} onToneChange={setTone} />
            </div>
            <div className="split-col">
              <Board fields={result.fields} />
              <Checklist fields={result.fields} edits={edits} />
              <ReplyLoop
                versions={versions}
                current={current}
                onApply={applyReply}
                onSwitch={switchVersion}
              />
              <div className="actions">
                <button className="primary" type="button" onClick={doCopyBrief}>Copy brief</button>
                <button type="button" onClick={doCopyMessage}>Copy message</button>
                <button type="button" onClick={() => copy(checklistItems(result.fields, edits).map((i) => "[ ] " + i.t).join("\n"), "Checklist")}>Copy checklist</button>
                <button type="button" onClick={doPrint}>Print or save as PDF</button>
                <button type="button" onClick={() => copy(shareLink(), "Share link")}>Copy a share link</button>
                {apiOk && <button type="button" onClick={save}>{savedId ? "Update saved brief" : "Save to history"}</button>}
                {savedId && (
                  <span className="saved-note">
                    Saved to your history{savedAt ? " · " + savedAt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : ""} as "{savedTitle}"
                  </span>
                )}
              </div>
            </div>
          </div>

        </section>
      )}

      {/* The suite tests the engine, not the current analysis, so it stays
          reachable on a fresh Review page too. */}
      <TestSuite rate={rate} />

      {result && (
        <div className="mobile-actions" aria-label="Quick actions">
          <button className="primary" type="button" onClick={run}>Review again</button>
          <button type="button" onClick={doCopyBrief}>Copy brief</button>
          <button type="button" onClick={doPrint}>Print / PDF</button>
        </div>
      )}

      <div className={"toast" + (toast ? " show" : "")} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
