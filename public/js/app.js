/* BriefReady app shell. Plain DOM, no framework, no build step. */
(function () {
  "use strict";

  var E = window.BriefEngine;
  var T = window.BriefTests;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = {
    text: "", pack: "web", rate: 1200,
    result: null, edits: {}, version: 1, tone: "formal", tests: null
  };

  var EXAMPLES = {
    web: "Hi, need a website for my business. Should look modern and professional. We need it live ASAP, maybe in 3-4 weeks? Budget is flexible. I'll send the photos and text later. Need a contact form and a gallery. Let me know the cost.",
    design: "Need a logo and brand identity for our cafe. Should look premium. We will send the menu and photos. Two rounds of changes are fine. Budget around 40,000. Need it before we open in March.",
    content: "Need 8 blog posts, about 1200 words each, for our website. Friendly tone. We will send the topic notes and a call recording for each. Please share your rate.",
    video: "Need a 60 second promo video for Instagram and YouTube. We have the footage from our shoot. Need 9:16 and 1:1 versions. Two rounds of edits. Budget 60000."
  };

  /* ---------------------------------------------------------------- *
   * Formatting
   * ---------------------------------------------------------------- */
  function money(n) {
    if (n >= 100000) return "\u20B9" + (n / 100000).toFixed(n % 100000 === 0 ? 0 : 1) + " lakh";
    return "\u20B9" + Math.round(n).toLocaleString("en-IN");
  }
  function esc(s) { return E.esc(s); }
  function titleCase(s) {
    var brands = { wordpress: "WordPress", shopify: "Shopify", wix: "Wix", squarespace: "Squarespace",
      webflow: "Webflow", react: "React", laravel: "Laravel", php: "PHP", flutter: "Flutter",
      android: "Android", ios: "iOS", html: "HTML", razorpay: "Razorpay" };
    var k = String(s).toLowerCase().trim();
    if (brands[k]) return brands[k];
    return String(s).replace(/\w\S*/g, function (t) { return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); });
  }

  /* ---------------------------------------------------------------- *
   * Boot animations
   * ---------------------------------------------------------------- */
  function boot() {
    document.body.classList.add("ready");
    $$("[data-enter]").forEach(function (el, i) {
      el.style.animationDelay = (60 + i * 70) + "ms";
      el.classList.add("enter");
    });
  }

  /* ---------------------------------------------------------------- *
   * Analyse
   * ---------------------------------------------------------------- */
  function analyse() {
    var text = $("#src").value.trim();
    if (!text) { toast("Paste a request first"); $("#src").focus(); return; }

    state.text = text;
    state.pack = $("#pack").value;
    state.rate = parseInt($("#rate").value, 10) || 1200;
    state.edits = {};
    state.version = 1;

    var scan = $("#scan");
    scan.classList.add("run");

    setTimeout(function () {
      state.result = E.analyse(text, state.pack, state.rate);
      render();
      scan.classList.remove("run");
      $("#results").hidden = false;
      $("#results").classList.add("enter");
      $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
    }, 420);
  }

  /* ---------------------------------------------------------------- *
   * Render
   * ---------------------------------------------------------------- */
  function render() {
    renderRisk();
    renderLedger();
    renderSource();
    renderBoard();
    renderBrief();
    renderChecklist();
    renderQuestions();
    updateShare();
  }

  function renderRisk() {
    var r = state.result.risk;
    $("#riskLow").textContent = r.lowHours + " h";
    $("#riskHigh").textContent = r.highHours + " h";
    $("#riskMoney").textContent = money(r.lowMoney) + " to " + money(r.highMoney);
    $("#riskRate").textContent = "if every open decision lands on its most expensive reading, at " + money(r.rate) + " an hour";
    $("#riskOpen").textContent = r.openCount + " decisions still open";
    var pct = r.highHours ? Math.max(6, Math.min(100, (r.lowHours / r.highHours) * 100)) : 4;
    $("#riskBarLow").style.width = pct + "%";
  }

  function renderLedger() {
    var l = state.result.ledger;
    $("#ledProposed").textContent = l.proposed;
    $("#ledFields").textContent = l.fields;
    $("#ledVerified").textContent = l.verified;
    $("#ledRejected").textContent = l.rejected.length;
    var box = $("#ledgerRejects");
    box.innerHTML = "";
    if (!l.rejected.length) {
      box.innerHTML = '<p class="muted small">Nothing was rejected on this request. Every phrase the tool proposed was found again in your text.</p>';
      return;
    }
    l.rejected.forEach(function (r) {
      var row = document.createElement("div");
      row.className = "reject";
      row.innerHTML = '<code>' + esc(r.quote) + '</code><span>' + esc(r.reason) + '</span>';
      box.appendChild(row);
    });
  }

  function renderSource() {
    var text = state.text;
    var spans = [];
    state.result.fields.forEach(function (f) {
      if (f.start !== null && f.start !== undefined) spans.push({ s: f.start, e: f.end, id: f.id });
    });
    spans.sort(function (a, b) { return a.s - b.s; });
    var html = "", cursor = 0;
    spans.forEach(function (sp) {
      if (sp.s < cursor) return;
      html += esc(text.slice(cursor, sp.s));
      html += '<mark data-field="' + sp.id + '">' + esc(text.slice(sp.s, sp.e)) + "</mark>";
      cursor = sp.e;
    });
    html += esc(text.slice(cursor));
    $("#source").innerHTML = html || '<span class="muted">Nothing pasted.</span>';
    $("#sourceCount").textContent = spans.length + " phrases quoted";
  }

  function renderBoard() {
    var cols = [
      { k: "confirmed", head: "Confirmed", note: "quote checked against your text", cls: "ok" },
      { k: "unclear", head: "Unclear", note: "the wording hides a decision", cls: "warn" },
      { k: "missing", head: "Missing", note: "the request is silent", cls: "miss" }
    ];
    var board = $("#board");
    board.innerHTML = "";
    cols.forEach(function (c, ci) {
      var items = state.result.fields.filter(function (f) { return f.status === c.k; });
      var col = document.createElement("div");
      col.className = "col";
      col.innerHTML = '<div class="colhead ' + c.cls + '"><span>' + c.head + "</span><b>" + items.length + "</b></div>" +
        '<div class="colnote">' + c.note + "</div>";
      items.sort(function (a, b) { return (b.high - b.low) - (a.high - a.low); });
      items.forEach(function (f, i) {
        var d = document.createElement("article");
        d.className = "item " + c.cls;
        d.style.animationDelay = (ci * 60 + i * 28) + "ms";
        var inner = '<h4>' + esc(f.label) + "</h4>";
        if (c.k === "confirmed") {
          inner += '<p class="val">' + esc(f.value) + '<span class="tag-ok">verified</span></p>';
          inner += '<p class="quote">"' + esc(f.quote) + '"</p>';
        } else if (c.k === "unclear") {
          inner += '<p class="val">' + esc(f.value) + "</p>";
          inner += '<p class="quote">"' + esc(f.quote) + '"</p>';
          if (f.blocks) inner += '<p class="meta">Blocks ' + esc(f.blocks) + "</p>";
          if (f.readings) {
            inner += '<ul class="readings">' + f.readings.slice(0, 3).map(function (r) {
              return "<li><span>" + esc(r.t) + "</span><b>" + r.low + " to " + r.high + " h</b></li>";
            }).join("") + "</ul>";
          }
        } else {
          inner += '<p class="val muted">Not stated</p>';
          if (f.blocks) inner += '<p class="meta">Blocks ' + esc(f.blocks) + "</p>";
        }
        if (c.k !== "confirmed" && f.high > f.low) {
          inner += '<p class="spread">' + (f.high - f.low) + " h of exposure</p>";
        }
        d.innerHTML = inner;
        d.tabIndex = 0;
        d.addEventListener("click", function () { pulse(f.id); });
        d.addEventListener("keydown", function (e) { if (e.key === "Enter") pulse(f.id); });
        col.appendChild(d);
      });
      if (!items.length) {
        var empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "Nothing here.";
        col.appendChild(empty);
      }
      board.appendChild(col);
    });
    $("#boardCount").textContent = state.result.risk.confirmed + " confirmed of " + state.result.fields.length;
  }

  function pulse(id) {
    var m = document.querySelector('mark[data-field="' + id + '"]');
    if (!m) return;
    m.scrollIntoView({ block: "center", behavior: "smooth" });
    m.classList.add("pulse");
    setTimeout(function () { m.classList.remove("pulse"); }, 1200);
  }

  function briefLines() {
    return state.result.fields.map(function (f) {
      var v = state.edits[f.id];
      var text;
      if (v !== undefined) text = v;
      else if (f.status === "confirmed") text = f.value;
      else if (f.status === "unclear") text = "To be confirmed. The request says " + f.value + ".";
      else text = "To be confirmed.";
      return { id: f.id, label: f.label, text: text, tbc: f.status !== "confirmed" && v === undefined, edited: v !== undefined };
    });
  }

  function renderBrief() {
    var wrap = $("#brief");
    wrap.innerHTML = "";
    briefLines().forEach(function (l, i) {
      var d = document.createElement("div");
      d.className = "briefrow" + (l.tbc ? " tbc" : "");
      d.style.animationDelay = (i * 20) + "ms";
      d.innerHTML = '<span class="k">' + esc(l.label) + "</span>" +
        '<span class="v" contenteditable="true" data-id="' + l.id + '">' + esc(l.text) + "</span>" +
        (l.edited ? '<em class="edited">edited by you</em>' : "");
      var v = $(".v", d);
      v.addEventListener("blur", function () {
        var t = v.textContent.trim();
        var base = state.result.fields.filter(function (f) { return f.id === l.id; })[0];
        var orig = base.status === "confirmed" ? base.value : (base.status === "unclear" ? "To be confirmed. The request says " + base.value + "." : "To be confirmed.");
        if (t && t !== orig) state.edits[l.id] = t; else delete state.edits[l.id];
        renderBrief(); renderQuestions();
      });
      v.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); v.blur(); }
      });
      wrap.appendChild(d);
    });
  }

  function renderChecklist() {
    var ul = $("#checklist");
    ul.innerHTML = "";
    var items = [];
    state.result.fields.forEach(function (f) {
      if (f.status !== "confirmed") return;
      if (f.id === "deliverable") items.push({ t: "Deliver the " + f.value.toLowerCase(), s: f.quote });
      else if (f.id === "page_count") items.push({ t: f.value + " built and signed off", s: f.quote });
      else if (f.id === "features") f.value.split(", ").forEach(function (x) { items.push({ t: x + " working", s: f.quote }); });
      else if (f.id === "platform") items.push({ t: "Runs on " + titleCase(f.value), s: f.quote });
      else if (f.id === "definition_of_done") items.push({ t: f.value + " completed", s: f.quote });
    });
    if (!items.length) {
      ul.innerHTML = '<li class="empty">Nothing can be listed yet. The request does not confirm a single deliverable.</li>';
      return;
    }
    items.forEach(function (it) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="box"></span><span><b>' + esc(it.t) + '</b><em>from "' + esc(it.s) + '"</em></span>';
      ul.appendChild(li);
    });
  }

  function renderQuestions() {
    var qs = E.questions(state.result);
    var ol = $("#questions");
    ol.innerHTML = "";
    if (!qs.length) {
      ol.innerHTML = '<li class="empty">Nothing left to ask. Every field this pack needs is confirmed.</li>';
      $("#copyQuestions").disabled = true;
      return;
    }
    $("#copyQuestions").disabled = false;
    qs.forEach(function (q) {
      var li = document.createElement("li");
      li.innerHTML = '<span class="q">' + esc(q.q) + '</span><span class="why">' + esc(q.why) + " Adds " + q.weight + " h of exposure if guessed.</span>";
      ol.appendChild(li);
    });
  }

  /* ---------------------------------------------------------------- *
   * Client message in three tones
   * ---------------------------------------------------------------- */
  function message() {
    var qs = E.questions(state.result);
    var name = "Hi";
    var lines = [];
    if (state.tone === "formal") {
      lines.push("Dear client,");
      lines.push("");
      lines.push("Thank you for the details. Before I send the scope and the date, I need a few points confirmed:");
    } else if (state.tone === "whatsapp") {
      lines.push(name + ", thanks for sharing this.");
      lines.push("Quick few things before I put the scope and date together:");
    } else {
      lines.push("Hi, request mil gaya. Scope aur date bhejne se pehle bas ye confirm kar lo:");
    }
    lines.push("");
    qs.forEach(function (q, i) { lines.push((i + 1) + ". " + q.q); });
    lines.push("");
    if (state.tone === "formal") lines.push("Once these are confirmed I will send a single scope document with the timeline and the deliverables list.");
    else if (state.tone === "whatsapp") lines.push("Once you confirm these I will send the scope and the date in one message.");
    else lines.push("Ye confirm ho jaye to main scope aur date ek hi message me bhej deta hoon.");
    return lines.join("\n");
  }

  function briefText() {
    var out = ["PROJECT BRIEF", ""];
    briefLines().forEach(function (l) {
      out.push(l.label.toUpperCase());
      out.push(l.text);
      out.push("");
    });
    var open = state.result.fields.filter(function (f) { return f.status !== "confirmed"; });
    if (open.length) {
      out.push("STILL TO CONFIRM");
      open.forEach(function (f) { out.push("- " + f.label); });
      out.push("");
    }
    out.push("Every confirmed line is quoted from the client's own request. Nothing was filled in by the tool.");
    return out.join("\n");
  }

  function checklistText() {
    var out = ["DELIVERABLES", ""];
    $$("#checklist li").forEach(function (li) {
      var b = $("b", li);
      if (b) out.push("[ ] " + b.textContent);
    });
    return out.join("\n");
  }

  /* ---------------------------------------------------------------- *
   * Copy, print, share
   * ---------------------------------------------------------------- */
  function copy(text, label) {
    var done = function () { toast(label + " copied"); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacy(text, done); });
    } else legacy(text, done);
  }
  function legacy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;left:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("Select the text and copy it manually"); }
    document.body.removeChild(ta);
  }

  function shareLink() {
    var payload = { t: state.text, p: state.pack, r: state.rate, e: state.edits };
    var json = JSON.stringify(payload);
    var b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return location.origin + location.pathname + "#b=" + b64;
  }
  function updateShare() {
    var a = $("#shareLink");
    if (a) a.dataset.link = shareLink();
  }
  function readHash() {
    var m = location.hash.match(/#b=(.+)$/);
    if (!m) return null;
    try {
      var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      return JSON.parse(decodeURIComponent(escape(atob(b64))));
    } catch (e) { return null; }
  }

  /* ---------------------------------------------------------------- *
   * Test panel
   * ---------------------------------------------------------------- */
  function runTests() {
    var btn = $("#runTests");
    btn.disabled = true;
    btn.textContent = "Running 40 cases";
    setTimeout(function () {
      var r = T.run(E, state.rate);
      state.tests = r;
      renderTests(r);
      btn.disabled = false;
      btn.textContent = "Run the 40 case suite again";
    }, 260);
  }

  function renderTests(r) {
    $("#testMetrics").hidden = false;
    $("#mAccuracy").textContent = r.accuracy + "%";
    $("#mSpan").textContent = r.spanValidity + "%";
    $("#mFalse").textContent = r.falseConfirmed;
    $("#mVague").textContent = r.vagueRecall + "%";
    $("#mCases").textContent = r.casesPassed + " of " + r.total;
    var body = $("#testRows");
    body.innerHTML = "";
    r.rows.forEach(function (row) {
      var tr = document.createElement("tr");
      tr.className = row.ok ? "pass" : "fail";
      tr.innerHTML = "<td>" + row.id + "</td><td>" + esc(row.pack) + "</td><td>" + row.confirmed +
        "</td><td>" + row.open + "</td><td>" + (row.ok ? "pass" : esc(row.failures.join("; "))) + "</td>";
      body.appendChild(tr);
    });
  }

  /* ---------------------------------------------------------------- *
   * Misc UI
   * ---------------------------------------------------------------- */
  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2000);
  }

  function syncRate() {
    var v = parseInt($("#rate").value, 10);
    $("#rateOut").textContent = money(v || 1200);
    state.rate = v || 1200;
    if (state.result) { state.result = E.analyse(state.text, state.pack, state.rate); render(); }
  }

  /* ---------------------------------------------------------------- *
   * Wiring
   * ---------------------------------------------------------------- */
  function init() {
    $("#btnAnalyse").addEventListener("click", analyse);
    $("#btnExample").addEventListener("click", function () {
      $("#src").value = EXAMPLES[$("#pack").value];
      $("#src").focus();
    });
    $("#pack").addEventListener("change", function () {
      if (!$("#src").value.trim()) $("#src").value = EXAMPLES[this.value];
    });
    $("#rate").addEventListener("input", syncRate);
    $("#src").addEventListener("input", function () {
      var w = this.value.trim() ? this.value.trim().split(/\s+/).length : 0;
      $("#wordCount").textContent = w ? w + " words" : "";
    });

    $("#copyBrief").addEventListener("click", function () { copy(briefText(), "Brief"); });
    $("#copyQuestions").addEventListener("click", function () { copy(message(), "Message"); });
    $("#copyChecklist").addEventListener("click", function () { copy(checklistText(), "Checklist"); });
    $("#printBrief").addEventListener("click", function () { window.print(); });
    $("#shareLink").addEventListener("click", function () {
      copy(this.dataset.link, "Share link");
    });

    $$("[data-tone]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-tone]").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        state.tone = b.dataset.tone;
        $("#msgPreview").textContent = message();
      });
    });

    $("#ledgerToggle").addEventListener("click", function () {
      var p = $("#ledgerPanel");
      p.hidden = !p.hidden;
      this.setAttribute("aria-expanded", String(!p.hidden));
    });

    $("#runTests").addEventListener("click", runTests);
    $("#testsToggle").addEventListener("click", function () {
      var p = $("#testsBody");
      p.hidden = !p.hidden;
      this.setAttribute("aria-expanded", String(!p.hidden));
      if (!p.hidden && !state.tests) runTests();
    });

    var shared = readHash();
    if (shared && shared.t) {
      $("#src").value = shared.t;
      if (shared.p) { $("#pack").value = shared.p; }
      if (shared.r) { $("#rate").value = shared.r; }
      state.pack = $("#pack").value;
      state.rate = shared.r || 1200;
      $("#rateOut").textContent = money(state.rate);
      state.text = shared.t;
      state.result = E.analyse(shared.t, state.pack, state.rate);
      state.edits = shared.e || {};
      render();
      $("#results").hidden = false;
    }

    boot();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
