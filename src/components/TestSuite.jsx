import React, { useState } from "react";

const TOTAL = window.BriefTests ? window.BriefTests.FIXTURES.length : 44;

export default function TestSuite({ rate }) {
  const [result, setResult] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  function run() {
    setBusy(true);
    setTimeout(() => {
      const r = window.BriefTests.run(window.BriefEngine, rate);
      setResult(r);
      setBusy(false);
      setOpen(true);
    }, 200);
  }

  return (
    <section className="card tests" id="suite">
      <div className="card-head">
        <h2>The suite, on your machine</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="sm" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Hide the cases" : "Show the cases"}
          </button>
          <button className="sm" type="button" onClick={run} disabled={busy}>
            {busy ? "Running" : result ? "Run again" : "Run the " + TOTAL + " case suite"}
          </button>
        </div>
      </div>
      {open && (
        <div className="card-body">
          {result && (
            <>
            <p className="small muted" style={{ marginBottom: 12 }}>
              Coverage: {["web", "design", "content", "video"].map((pk) => pk + " " + result.rows.filter((r) => r.pack === pk).length).join(" · ")} cases.
            </p>
            <div className="metrics">
              <div className="metric"><b>{result.accuracy}%</b><span>field accuracy</span></div>
              <div className="metric"><b>{result.spanValidity}%</b><span>quotes still found in source</span></div>
              <div className="metric"><b>{result.falseConfirmed}</b><span>confirmed lines without a quote</span></div>
              <div className="metric"><b>{result.vagueRecall}%</b><span>vague terms caught</span></div>
              <div className="metric"><b>{result.casesPassed} of {result.total}</b><span>cases passing</span></div>
            </div>
            </>
          )}
          <div className="tablewrap">
            <table>
              <thead>
                <tr><th>Case</th><th>Pack</th><th>Confirmed</th><th>Open</th><th>Result</th></tr>
              </thead>
              <tbody>
                {(result ? result.rows : []).map((row) => (
                  <tr key={row.id} className={row.ok ? "pass" : "fail"}>
                    <td>{row.id}</td><td>{row.pack}</td><td>{row.confirmed}</td><td>{row.open}</td>
                    <td>{row.ok ? "pass" : row.failures.join("; ")}</td>
                  </tr>
                ))}
                {!result && (
                  <tr><td colSpan={5} className="muted">Press run. Every figure is computed in your browser from the built-in case suite.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
