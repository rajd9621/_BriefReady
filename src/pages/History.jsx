import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const PACK_LABEL = { web: "Web or app", design: "Design or brand", content: "Content or SEO", video: "Video" };

function when(iso) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return Math.floor(diff / 60) + " min ago";
  if (diff < 86400) return Math.floor(diff / 3600) + " h ago";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function History() {
  const { user, loading, apiOk } = useAuth();
  const [briefs, setBriefs] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetch("/api/briefs", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d) => { if (alive) setBriefs(d.briefs || []); })
      .catch(() => { if (alive) setError("Could not load your history."); });
    return () => { alive = false; };
  }, [user]);

  async function remove(id) {
    if (!window.confirm("Delete this brief? This cannot be undone.")) return;
    const res = await fetch("/api/briefs/" + id, { method: "DELETE", credentials: "same-origin" });
    if (res.ok) setBriefs((b) => b.filter((x) => x.id !== id));
  }

  if (loading) {
    return <section className="wrap page-head"><h1>One moment</h1></section>;
  }

  if (!apiOk) {
    return (
      <section className="wrap page-head">
        <h1>History needs the BriefReady server</h1>
        <p>This copy is running as a static site, so accounts and saved briefs are switched off. The review page works in full.</p>
        <p style={{ marginTop: 22 }}>
          <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review without an account</Link>
        </p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="wrap page-head">
        <h1>Your history needs an account</h1>
        <p>Briefs are kept against your account so you can reopen one a week later. The review page still works without signing in.</p>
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
          <h1>Your briefs</h1>
          <p>
            Signed in as {user.name}. {briefs ? briefs.length + " saved" : "Loading"}. Every brief keeps the
            request it came from, so you can reopen it and pick the conversation up where it stopped.
          </p>
          <div className="cta-row">
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review a new request</Link>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        {error && <p className="form-error">{error}</p>}
        {briefs && briefs.length === 0 && (
          <div className="empty-history empty-history-big">
            <p className="empty-num">0 saved</p>
            <p>Nothing saved yet.</p>
            <p className="muted">Open a request, press review, then save it. It will appear here as a card, with its date, its clarity and the number of open decisions.</p>
            <p style={{ marginTop: 18 }}>
              <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review your first request</Link>
            </p>
          </div>
        )}
        <div className="history-grid">
          {(briefs || []).map((b) => (
            <article key={b.id} className="history-card">
              <div className="history-card-top">
                <span className="chipfield">{PACK_LABEL[b.pack] || b.pack}</span>
                <span className="history-date">{when(b.updatedAt)}</span>
              </div>
              <h3>{b.title}</h3>
              <p className="history-meta">{b.words} words</p>
              <div className="history-counts">
                <span><b>{b.confirmed}</b> confirmed</span>
                <span><b>{b.open}</b> open</span>
              </div>
              <div className="history-actions">
                <Link className="btn primary sm" to={"/review?id=" + b.id} style={{ textDecoration: "none" }}>Open</Link>
                <button className="ghost sm" type="button" onClick={() => remove(b.id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
