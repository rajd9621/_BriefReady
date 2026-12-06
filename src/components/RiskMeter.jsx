import React from "react";

/* How risky is this brief, from the numbers the engine already computed.
 * The meter position is 100 minus the clarity score, and the band comes
 * from that same number. The drivers are shown beside it, so the meter
 * never asks to be trusted on its own. */
export default function RiskMeter({ result }) {
  const missing = result.fields.filter((f) => f.status === "missing").length;
  const unclear = result.fields.filter((f) => f.status === "unclear").length;
  const hours = result.risk.highHours;
  const risk = 100 - result.clarity.score;
  const band = risk <= 30 ? "Low" : risk <= 65 ? "Medium" : "High";
  const cls = risk <= 30 ? "low" : risk <= 65 ? "med" : "high";
  const pos = Math.max(1, Math.min(99, risk));
  return (
    <section className={"risk-meter " + cls} aria-label="Risk meter">
      <div className="risk-meter-head">
        <p className="eyebrow">Risk meter</p>
        <p className="risk-level">{band} risk</p>
      </div>
      <div className="risk-track" role="img" aria-label={"Risk " + risk + " out of 100, " + band + " risk"}>
        <i className="risk-zone low" aria-hidden="true" />
        <i className="risk-zone med" aria-hidden="true" />
        <i className="risk-zone high" aria-hidden="true" />
        <b className="risk-marker" style={{ left: pos + "%" }} aria-hidden="true" />
      </div>
      <div className="risk-labels" aria-hidden="true"><span>Low</span><span>Medium</span><span>High</span></div>
      <p className="small muted">
        From the numbers on this page: {missing} missing, {unclear} unclear, {hours} h exposure if every open decision is guessed.
      </p>
    </section>
  );
}
