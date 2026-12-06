import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getSettings, saveSettings, TONE_LABEL } from "../lib/member.js";

export default function Settings() {
  const { user, loading, apiOk } = useAuth();
  const [rate, setRate] = useState(1200);
  const [tone, setTone] = useState("formal");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    if (!user) return;
    const s = getSettings(user.id);
    setRate(s.rate);
    setTone(s.tone);
  }, [user]);

  function save(e) {
    e.preventDefault();
    if (!user) return;
    saveSettings(user.id, { rate: Number(rate) > 0 ? Number(rate) : 1200, tone });
    setSaved("Settings saved. The Review page will use this rate and tone as its default.");
  }

  if (loading) {
    return <section className="wrap page-head"><h1>One moment</h1></section>;
  }
  if (!apiOk) {
    return (
      <section className="wrap page-head">
        <h1>Settings need the BriefReady server</h1>
        <p>This copy is running as a static site, so accounts are switched off. The review page works in full.</p>
        <p style={{ marginTop: 22 }}><Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review without an account</Link></p>
      </section>
    );
  }
  if (!user) {
    return (
      <section className="wrap page-head">
        <h1>Settings need an account</h1>
        <p>Your rate and default tone are kept against your account. The review page still works without signing in.</p>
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
          <h1>Profile and settings</h1>
          <p>Your account details, and the defaults the Review page starts with.</p>
          <div className="cta-row">
            <Link className="btn" to="/dashboard" style={{ textDecoration: "none" }}>Back to dashboard</Link>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        <div className="card dash-card" style={{ maxWidth: 640 }}>
          <div className="card-body">
            <form onSubmit={save} className="settings-form">
              <div>
                <label className="mini" htmlFor="set-name">Your name</label>
                <input id="set-name" type="text" value={user.name} readOnly aria-readonly="true" />
                <p className="muted small" style={{ marginTop: 6 }}>This is the name on your account. It is shown here as it is saved.</p>
              </div>
              <div>
                <label className="mini" htmlFor="set-email">Email</label>
                <input id="set-email" type="email" value={user.email} readOnly aria-readonly="true" />
              </div>
              <div>
                <label className="mini" htmlFor="set-rate">Your hourly rate</label>
                <input id="set-rate" type="number" min="100" max="20000" step="100" value={rate} onChange={(e) => setRate(Number(e.target.value) || 1200)} />
                <p className="muted small" style={{ marginTop: 6 }}>Used as the default rate on the Review page, and in the exposure money.</p>
              </div>
              <div>
                <label className="mini">Default message tone</label>
                <div className="tone" role="group" aria-label="Default message tone">
                  {Object.keys(TONE_LABEL).map((t) => (
                    <button key={t} type="button" className={tone === t ? "on" : ""} onClick={() => setTone(t)}>{TONE_LABEL[t]}</button>
                  ))}
                </div>
                <p className="muted small" style={{ marginTop: 6 }}>The message preview on the Review page starts in this tone. You can still switch it there.</p>
              </div>
              <button className="btn primary" type="submit">Save settings</button>
              {saved && <p className="small" role="status">{saved}</p>}
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
