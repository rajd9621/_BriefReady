import React from "react";

/* A ring that fills as the request gets settled.
 * Drawn with strokes only, so it stays crisp and needs no library. */
export default function ClarityRing({ clarity }) {
  const score = clarity.score;
  const R = 52;
  const C = 2 * Math.PI * R;
  const dash = (C * score) / 100;
  const band = clarity.band;

  return (
    <div className={"clarity " + band}>
      <div className="clarity-ring">
        <svg viewBox="0 0 140 140" role="img" aria-label={"Clarity score " + score + " out of 100"}>
          <circle cx="70" cy="74" r={R} fill="none" stroke="var(--line)" strokeWidth="9" opacity=".55" />
          <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth="9" />
          <circle
            cx="70" cy="70" r={R} fill="none"
            stroke="var(--accent)" strokeWidth="9"
            strokeDasharray={dash + " " + C}
            transform="rotate(-90 70 70)"
            className="clarity-arc"
          />
          <circle cx="70" cy="70" r={R - 13} fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="2 5" />
        </svg>
        <div className="clarity-num">
          <b>{score}</b>
          <span>of 100</span>
        </div>
      </div>
      <div className="clarity-text">
        <span className="eyebrow">Clarity score</span>
        <p className="clarity-head">
          {band === "ready" ? "Clear enough to send" : band === "close" ? "Close, a few gaps left" : "Still mostly silence"}
        </p>
        <p className="small muted">
          {clarity.confirmed} of {clarity.total} fields confirmed. Print and copy work at any score.
        </p>
      </div>
    </div>
  );
}
