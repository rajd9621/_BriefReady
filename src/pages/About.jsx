import React from "react";
import { Link } from "react-router-dom";

/* Visual enhancement only: the words on this page are exactly as they
 * were, including the three Round 3 improvements, which stay as-is.
 * The sections are glowing cards with icons, in the same navy and blue
 * style as the How it works page. */
export default function About() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <h1>A small team building a small, stubborn tool</h1>
          <p>BriefReady is the Round 2 build for CodeCrafters India 2026, from The Hellfire Coders. The idea came from one observation: most project disputes start in a message nobody read twice.</p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        <article className="how-card about-wide">
          <span className="how-ic" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3v5h-5" /></svg>
          </span>
          <h2>What changed after Round 1</h2>
          <p>
            The plan called for a Next.js app with a hosted language model. What shipped is a React front end,
            a Node server and a deterministic engine, because the central claim of the product is that it can be
            checked. A model behind the same verifier is the first improvement planned for Round 3, and the
            verifier is already built to receive it.
          </p>
        </article>

        <h2 className="about-sec-title">The three improvements for Round 3</h2>
        <div className="how-grid">
          <article className="how-card">
            <span className="stage-num" aria-hidden="true">01</span>
            <span className="how-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.2 1.1 2.2h5c0-1 .4-1.6 1.1-2.2A6 6 0 0 0 12 3Z" /></svg>
            </span>
            <h3>A model proposer behind the same verifier.</h3>
            <p>Field accuracy goes up, quote validity stays at 100 percent.</p>
          </article>

          <article className="how-card">
            <span className="stage-num" aria-hidden="true">02</span>
            <span className="how-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3v5h-5" /><path d="M4 12a8 8 0 1 0 2.3 5.6" /><path d="M4 21v-5h5" /></svg>
            </span>
            <h3>Brief version two as a real round trip.</h3>
            <p>Paste the client reply and see what closed, what changed and what newly broke.</p>
          </article>

          <article className="how-card">
            <span className="stage-num" aria-hidden="true">03</span>
            <span className="how-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" /><circle cx="17" cy="9" r="2.6" /><path d="M16 15.2c2.6.3 4.6 1.8 5.2 4.3" /></svg>
            </span>
            <h3>Shared briefs for a studio.</h3>
            <p>Comments on a field and an owner on every open decision, readable without an account.</p>
          </article>
        </div>

        <article className="how-card about-wide">
          <span className="how-ic" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" /><path d="M9 12l2 2 4-4" /></svg>
          </span>
          <h2>How to check our claims</h2>
          <p>
            Open the review page, press run on the case suite, and read the numbers it produces in your own
            browser. The source is public, the suite is in the repository, and the build has no hidden steps.
          </p>
        </article>

        <p className="how-cta">
          <Link className="btn primary how-cta-btn" to="/review" style={{ textDecoration: "none" }}>Open the review page</Link>
        </p>
      </section>
    </>
  );
}
