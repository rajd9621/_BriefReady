import React from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";

/* Visual enhancement only: every word on this page stays exactly as it
 * was. The sections below the hero are glowing navy and blue cards with
 * icons, in the same style as the How it works page. */
const I = ({ d, children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children || <path d={d} />}</svg>
);
const MsgIcon = () => <I><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1L3 20l1-5.3A8.5 8.5 0 1 1 21 11.5Z" /></I>;
const GuessIcon = () => <I><circle cx="12" cy="12" r="9" /><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.1.9-1.1 1.8" /><circle cx="12" cy="17" r=".4" fill="currentColor" /></I>;
const BillIcon = () => <I><path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21V3Z" /><path d="M9 8h6M9 12h6" /></I>;
const PasteIcon = () => <I><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4a3 3 0 0 1 6 0" /><path d="M9 11h6M9 15h4" /></I>;
const SplitIcon = () => <I><rect x="3" y="5" width="7.5" height="14" rx="1.5" /><rect x="13.5" y="5" width="7.5" height="14" rx="1.5" /></I>;
const SendIcon = () => <I><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z" /><path d="M21 3 10 13" /></I>;
const QuoteIcon = () => <I><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" /><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" /></I>;
const RupeeIcon = () => <I><path d="M6 4h12M6 8.5h12M6 4c6.5 0 8.5 2 8.5 4.5S12.5 13 8.5 13H6l8.5 8" /></I>;
const LangIcon = () => <I><path d="M4 6h8M8 4v2c0 4-2 7-4.5 8.5M5 9c1.5 2.5 4 5.5 7 6.5" /><path d="M13 20l4.5-10L22 20" /><path d="M14.8 16.5h5.4" /></I>;
const ShieldXIcon = () => <I><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" /><path d="M9.5 9.5l5 5M14.5 9.5l-5 5" /></I>;
const GaugeIcon = () => <I><path d="M20 15a8 8 0 1 0-16 0" /><path d="M12 15l3.5-3.5" /><path d="M3.5 19h17" /></I>;
const MonitorIcon = () => <I><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></I>;
const PenIcon = () => <I><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" /></I>;
const DocIcon = () => <I><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z" /><path d="M14 3v6h6" /><path d="M9 13h6M9 17h6" /></I>;
const VideoIcon = () => <I><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10 9.5l5 2.5-5 2.5V9.5Z" /></I>;

const STEPS = [
  { tag: "01", h: "Paste the message", p: "The request stays exactly as it arrived, in English, Hindi or Hinglish. No cleanup, no rewriting.", ic: <PasteIcon /> },
  { tag: "02", h: "Read the split", p: "Confirmed, Unclear and Missing, each with the phrase it came from and the decision it blocks.", ic: <SplitIcon /> },
  { tag: "03", h: "Send the questions", p: "A ranked list, written to send as it is, in the language your client used.", ic: <SendIcon /> }
];

const WHY = [
  { h: "The message", p: "A client sends four lines on WhatsApp. They are in a hurry, so the deadline is \"ASAP\" and the look is \"modern\".", ic: <MsgIcon /> },
  { h: "The guess", p: "You have to put a price and a date on it tonight. So you fill the gaps yourself, quietly, and hope the reading matches.", ic: <GuessIcon /> },
  { h: "The bill", p: "Six weeks later the client wants a design system and you priced a template. Nobody lied. The request simply never said.", ic: <BillIcon /> }
];

export default function Home() {
  const total = window.BriefTests ? window.BriefTests.FIXTURES.length : 44;

  return (
    <>
      <section className="wrap hero">
        <div className="hero-copy">
          <p className="eyebrow">Project brief review</p>
          <h1>Turn a vague request into a brief you can defend.</h1>
          <p className="lead">
            Paste the message your client sent. BriefReady separates what they actually confirmed from what is
            unclear and what is missing, quotes their own words beside every line, and writes the questions you
            still need answered. Nothing is filled in for you.
          </p>
          <div className="cta-row">
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review a request</Link>
            <Link className="btn" to="/how-it-works" style={{ textDecoration: "none" }}>How it works</Link>
            <span className="free-pill">Free forever, no card needed</span>
            <span className="cta-note">No account needed. Nothing uploaded.</span>
          </div>
          <div className="hero-meta">
            <span><b>0</b> invented facts</span>
            <span><b>3</b> languages read</span>
            <span><b>4</b> domain packs</span>
            <span><b>{total}</b> test cases, run in your browser</span>
          </div>
        </div>
        <aside className="hero-rail" aria-label="What one sentence comes back as">
          <p className="label"><span className="live-badge">Live example</span> One sentence, back from the tool</p>
          <p className="said">&ldquo;Build a modern website quickly. We need it live ASAP, budget is flexible.&rdquo;</p>
          <div className="rail-nums">
            <span><b>1</b> confirmed</span>
            <span><b>3</b> unclear</span>
            <span><b>8</b> missing</span>
            <span><b>8</b> questions</span>
          </div>
          <Link className="btn primary sm" to="/review?example=web" style={{ textDecoration: "none" }}>Run this live example &rarr;</Link>
          <Link to="/review" className="rail-alt">Try it on your own request &rarr;</Link>
        </aside>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>Why we built this</h2>
            <p>
              Not because writing a brief is hard. Because the expensive part happens before the brief exists,
              in a chat window, at night, when you have to decide what a client meant.
            </p>
          </div>
          <div className="steps">
            {WHY.map(({ h, p, ic }, i) => (
              <div className="step" key={h}>
                <div className="step-top"><span className="tag">{String(i + 1).padStart(2, "0")}</span><span className="step-ic">{ic}</span></div>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
          <p className="why-close">
            BriefReady is built for that hour. It does not write a nicer document. It shows you where the
            request is silent, and what silence costs.
          </p>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>What happens to one sentence</h2>
            <p>This is the example from the project brief, unchanged.</p>
          </div>
          <div className="example-strip">
            <div>
              <p className="label">The request</p>
              <p className="said">Build a modern website quickly. We need it live ASAP, budget is flexible.</p>
            </div>
            <div className="arrow" aria-hidden="true">
              <svg width="34" height="14" viewBox="0 0 34 14" fill="none">
                <path d="M0 7h31M25 1.5 31.5 7 25 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="label">What comes back</p>
              <p className="out">
                1 line confirmed (a website). 3 unclear: visual direction, delivery date and budget, each with
                two or three readings. 8 missing: page count, features, content owner, definition of done,
                revisions, platform, hosting and reference. 8 questions, ranked.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section usp-section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>Three things only this tool does</h2>
            <p>Not features on a list. The reasons the output can be trusted and used.</p>
          </div>
          <div className="grid-3">
            <div className="tile usp">
              <span className="tile-ic"><QuoteIcon /></span>
              <span className="num">01</span>
              <h3>A quote behind every confirmed line</h3>
              <p>
                The phrase and its position in your text are stored together, then checked again before the page
                draws. A line that cannot be found drops to Missing. You can click any card and land on the exact
                words.
              </p>
            </div>
            <div className="tile usp">
              <span className="tile-ic"><RupeeIcon /></span>
              <span className="num">02</span>
              <h3>Silence priced in rupees</h3>
              <p>
                Every open decision gets its cheapest and most expensive reading, in hours, multiplied by your
                own rate. The number at the top of the review is what guessing wrong could cost you, not a score.
              </p>
            </div>
            <div className="tile usp">
              <span className="tile-ic"><LangIcon /></span>
              <span className="num">03</span>
              <h3>It reads the language your client writes in</h3>
              <p>
                English, Hindi and Hinglish requests are read and quoted as they are. The questions come back in
                the same language, so you can send them without translating a thing.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>Three steps, no account</h2>
            <p>The whole workflow fits in one screen, and nothing is sent anywhere until you copy it.</p>
          </div>
          <div className="steps">
            {STEPS.map((s) => (
              <div className="step" key={s.tag}>
                <div className="step-top"><span className="tag">{s.tag}</span><span className="step-ic">{s.ic}</span></div>
                <h3>{s.h}</h3>
                <p>{s.p}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>Why you can trust the confirmed column</h2>
            <p>
              Every confirmed line carries the exact phrase it came from. Before the page renders, a verifier
              looks that phrase up again. If it is not there, the line drops to Missing.
            </p>
          </div>
          <div className="grid-3">
            <div className="tile"><span className="tile-ic"><QuoteIcon /></span><span className="num">01</span><h3>Quoted, not paraphrased</h3><p>The value and the evidence are stored together. A field without a quote cannot be confirmed.</p></div>
            <div className="tile"><span className="tile-ic"><ShieldXIcon /></span><span className="num">02</span><h3>Rejected claims are shown</h3><p>Numbers that do not mean what they look like, such as a follower count read as a budget, are refused and logged.</p></div>
            <div className="tile"><span className="tile-ic"><GaugeIcon /></span><span className="num">03</span><h3>Measured in front of you</h3><p>{total} cases run in your browser. Accuracy, quote validity and the false confirmed count are computed on the spot.</p></div>
          </div>
          <div className="cta-row">
            <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Try it on your own request</Link>
          </div>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="wrap">
          <div className="section-head">
            <h2>Four packs, one workflow</h2>
            <p>Web, design, content and video ask for different things. The pack changes the fields, the questions and the checklist.</p>
          </div>
          <div className="grid-4">
            <Link className="tile" to="/review?pack=web" style={{ textDecoration: "none" }}><span className="tile-ic"><MonitorIcon /></span><h3>Web or app</h3><p>Pages, features, platform, hosting, content owner, definition of done.</p><p className="tile-link">Try this pack &rarr;</p></Link>
            <Link className="tile" to="/review?pack=design" style={{ textDecoration: "none" }}><span className="tile-ic"><PenIcon /></span><h3>Design or brand</h3><p>Formats, usage rights, references, revision rounds, handover.</p><p className="tile-link">Try this pack &rarr;</p></Link>
            <Link className="tile" to="/review?pack=content" style={{ textDecoration: "none" }}><span className="tile-ic"><DocIcon /></span><h3>Content or SEO</h3><p>Word count, channels, tone, approval loop, topic inputs.</p><p className="tile-link">Try this pack &rarr;</p></Link>
            <Link className="tile" to="/review?pack=video" style={{ textDecoration: "none" }}><span className="tile-ic"><VideoIcon /></span><h3>Video</h3><p>Length, footage ownership, script, aspect ratios, edit rounds.</p><p className="tile-link">Try this pack &rarr;</p></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
