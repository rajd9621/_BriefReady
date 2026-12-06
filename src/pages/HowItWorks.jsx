import React from "react";
import { Link } from "react-router-dom";

/* Option 1 (chosen by the user): the eight stages as connected glowing
 * cards on the interactive neuron background: two columns on desktop,
 * one on mobile, joined by glowing connector stubs. Same eight stages,
 * same words, no new claims. Icons are inline SVG, one per stage. */
const ICONS = [
  /* Normalise: sliders */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" key="i0"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/><path d="M4 12h16"/></svg>,
  /* Propose: lightbulb */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" key="i1"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.2 1.1 2.2h5c0-1 .4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/></svg>,
  /* Support check: shield with a check */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" key="i2"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z"/><path d="M9 12l2 2 4-4"/></svg>,
  /* Verify: circle with a check */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" key="i3"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>,
  /* Open signals: megaphone */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" key="i4"><path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M14 9a4 4 0 0 1 0 6M17 6.5a8 8 0 0 1 0 11M10 18.5V21h3"/></svg>,
  /* Vague mapping: map */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" key="i5"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>,
  /* Exposure: bar chart */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" key="i6"><path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-3M20 16V6"/></svg>,
  /* Render: document */
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" key="i7"><path d="M6 2h8l5 5v15H6V2Z"/><path d="M14 2v5h5"/><path d="M9 12h7M9 16h7"/></svg>
];

const STAGES = [
  ["Normalise", "The text is kept exactly as pasted. Offsets point into the original, never into a cleaned copy."],
  ["Propose", "Each field runs its patterns. A proposal is a value, the phrase it came from, and character offsets."],
  ["Support check", "Each field declares what its evidence must look like. A follower count cannot be a budget."],
  ["Verify", "Every confirmed phrase is looked up again in the source. If it is gone, the field drops to Missing."],
  ["Open signals", "Some requests say out loud that something is undecided. Those become Unclear with a quote."],
  ["Vague mapping", "Vague words carry the decision they block and the readings they hide, with hour ranges."],
  ["Exposure", "The cheapest and the most expensive reading of every open decision, at your own rate."],
  ["Render", "The interface reads only the field objects. It has no other text to draw."]
];

function Chevron({ dir }) {
  return (
    <svg className="pipe-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {dir === "left" ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
    </svg>
  );
}

export default function HowItWorks() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Eight stages, one rule</p>
          <h1>How the tool decides what to say</h1>
          <p>Nothing appears in the brief that the client did not write. Each stage below is a card in the same pipeline. Move through them in order.</p>
        </div>
      </section>

      <section className="wrap">
        <div className="pipeline">
          {STAGES.map(([h, p], i) => (
            <article className="stage-card" key={h}>
              <div className="stage-side">
                <span className="stage-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="stage-ic" aria-hidden="true">{ICONS[i]}</span>
              </div>
              <div className="stage-main">
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
              <span className="stage-dot" aria-hidden="true" />
            </article>
          ))}
          <span className="pipe-chev-wrap c1" aria-hidden="true"><Chevron dir="left" /></span>
          <span className="pipe-chev-wrap c2" aria-hidden="true"><Chevron dir="right" /></span>
        </div>
      </section>

      <section className="wrap how-lower">
        <div className="how-grid">
          <article className="how-card">
            <span className="how-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" /><path d="M9 12l2 2 4-4" /></svg>
            </span>
            <h2>Why the confirmed column can be trusted</h2>
            <p>
              A brief is only useful if the client can read a line and disagree with it. A sentence the tool
              invented has nothing behind it, so it cannot be argued with, and it becomes a requirement nobody
              agreed to. The verifier exists to make that impossible rather than unlikely.
            </p>
            <p className="how-notice">
              Paste a two line request and the brief will contain zero facts the client did not write. That is a
              property of the code, not a promise in a prompt, and you can check it in the ledger on the review page.
            </p>
          </article>

          <article className="how-card">
            <span className="how-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8 16v-5M12 16V8M16 16v-3M20 16V6" /></svg>
            </span>
            <h2>What the numbers mean</h2>
            <p>
              The exposure figure at the top of the review is the cheapest and the most expensive honest reading of
              every open decision, added up in groups so that overlapping fields are not counted twice, multiplied
              by the hourly rate you enter. It is a planning range, not a quote.
            </p>
          </article>

          <article className="how-card">
            <span className="how-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M6 6l12 12" /></svg>
            </span>
            <h2>What it does not do</h2>
            <ul className="how-list">
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>
                It does not price work, and it does not write a contract.
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>
                It does not check whether the client is telling the truth.
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>
                It does not replace a conversation before you start.
              </li>
            </ul>
          </article>
        </div>

        <p className="how-cta">
          <Link className="btn primary how-cta-btn" to="/review" style={{ textDecoration: "none" }}>Open the review page</Link>
        </p>
      </section>
    </>
  );
}
