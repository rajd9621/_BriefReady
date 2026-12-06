import React from "react";
import { money } from "../lib/format.js";

export default function RiskStrip({ risk, confirmed, total, language }) {
  /* Exposure is a number the user may act on, so it is shown exactly as
     computed, at once. The old count-up animation made the same input
     read 280 h, then 246 h, then 228 h while it was still animating. */
  const hoursHigh = risk.highHours;
  const hoursLow = risk.lowHours;
  const openCount = risk.openCount;
  const confirmedCount = confirmed;
  const pct = risk.highHours ? Math.max(6, Math.min(100, (risk.lowHours / risk.highHours) * 100)) : 4;
  return (
    <section className="risk" aria-label="Exposure from open decisions">
      <div>
        <p className="eyebrow" style={{ marginBottom: 8 }}>Guess exposure</p>
        <p className="big">{money(risk.lowMoney)} to {money(risk.highMoney)}</p>
        <p className="sub">
          {hoursLow} h to {hoursHigh} h, if every open decision lands on its most expensive
          reading, at {money(risk.rate)} an hour
        </p>
        <div className="riskbar"><i style={{ width: pct + "%" }} /></div>
        <div className="risk-legend"><span>cheapest honest reading</span><span>most expensive</span></div>
      </div>
      <div className="risk-right">
        <div className="stat"><b>{openCount}</b><span>decisions still open</span></div>
        <div className="stat"><b>{confirmedCount} of {total}</b><span>confirmed lines</span></div>
        {language && (
          <div className="stat">
            <b className="lang-name">{language.label}</b>
            <span>read from the request</span>
          </div>
        )}
      </div>
    </section>
  );
}
