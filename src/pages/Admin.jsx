import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/* Read-only demo overview: aggregate counts only. No names, emails or
   request text are shown here, and nothing can be changed from this page. */
export default function Admin() {
  const { apiOk } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!apiOk) return;
    fetch("/api/admin/overview", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Could not load the overview."))))
      .then((d) => setData(d))
      .catch((e) => setError(e.message || "Could not load the overview."));
  }, [apiOk]);

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>Admin overview</h1>
          <p>
            A read-only demo view of the whole install: how many accounts and saved briefs exist, and the most
            recent briefs. Nothing here can be edited or deleted, and no personal data is shown.
          </p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        {!apiOk && (
          <div className="notice">
            This copy is running as a static site, so there is no server data to show. Run the Node server
            (<code>npm start</code>) and the overview appears here.
          </div>
        )}
        {apiOk && error && <p className="form-error" role="alert">{error}</p>}
        {apiOk && !data && !error && <p className="muted">Loading the overview…</p>}
        {apiOk && data && (
          <>
            <div className="metrics">
              <div className="metric"><b>{data.users}</b><span>accounts</span></div>
              <div className="metric"><b>{data.briefs}</b><span>saved briefs</span></div>
              <div className="metric"><b>{data.recent.length}</b><span>recent briefs listed</span></div>
              <div className="metric"><b>{data.packs ? Object.keys(data.packs).length : 4}</b><span>domain packs</span></div>
            </div>
            <div className="card" style={{ marginTop: 18 }}>
              <div className="card-head"><h2>Most recent briefs</h2><span className="meta">titles and counts only</span></div>
              <div className="tablewrap" style={{ border: 0, maxHeight: "none" }}>
                <table>
                  <thead>
                    <tr><th>Brief</th><th>Pack</th><th>Confirmed</th><th>Open</th><th>Updated</th></tr>
                  </thead>
                  <tbody>
                    {data.recent.length === 0 && (
                      <tr><td colSpan={5} className="muted">No briefs saved yet.</td></tr>
                    )}
                    {data.recent.map((b) => (
                      <tr key={b.id}>
                        <td>{b.title}</td>
                        <td>{b.pack}</td>
                        <td>{b.confirmed}</td>
                        <td>{b.open}</td>
                        <td>{new Date(b.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="muted small" style={{ marginTop: 14 }}>
              Demo overview. Aggregate counts only. No names, emails or request text are shown here.
            </p>
          </>
        )}
        <p style={{ marginTop: 26 }}><Link to="/review">Open the review page</Link></p>
      </section>
    </>
  );
}
