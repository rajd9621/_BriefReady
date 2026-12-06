import React, { useState } from "react";

export function messageFor(questions, tone) {
  const lines = [];
  if (tone === "hindi") {
    lines.push("नमस्ते,", "", "स्कोप और तारीख भेजने से पहले कुछ बातें कन्फर्म कर लेनी हैं:", "");
    questions.forEach((q, i) => lines.push((i + 1) + ". " + q.q));
    lines.push("");
    lines.push("इनके जवाब मिलने पर मैं स्कोप और तारीख एक ही मैसेज में भेज दूंगा।");
    return lines.join("\n");
  }
  if (tone === "formal") {
    lines.push("Dear client,", "", "Thank you for the details. Before I send the scope and the date, I need a few points confirmed:", "");
  } else if (tone === "whatsapp") {
    lines.push("Hi, thanks for sharing this.", "Quick few things before I put the scope and date together:", "");
  } else {
    lines.push("Hi, request mil gaya. Scope aur date bhejne se pehle bas ye confirm kar lo:", "");
  }
  questions.forEach((q, i) => lines.push((i + 1) + ". " + q.q));
  lines.push("");
  if (tone === "formal") lines.push("Once these are confirmed I will send a single scope document with the timeline and the deliverables list.");
  else if (tone === "whatsapp") lines.push("Once you confirm these I will send the scope and the date in one message.");
  else lines.push("Ye confirm ho jaye to main scope aur date ek hi message me bhej deta hoon.");
  return lines.join("\n");
}

export default function Questions({ questions, tone: toneProp, onToneChange }) {
  const [toneInner, setToneInner] = useState("formal");
  /* Controlled when Review passes a tone (settings or a template set the
     default); otherwise this card keeps its own tone state. */
  const tone = toneProp !== undefined ? toneProp : toneInner;
  const setTone = onToneChange || setToneInner;
  /* Long lists collapse to the top 5 with a toggle, so the card never
     runs the page off the screen. The message preview always has all of them. */
  const [showAll, setShowAll] = useState(false);
  const shown = showAll || questions.length <= 5 ? questions : questions.slice(0, 5);
  return (
    <div className="card">
      <div className="card-head">
        <h2>Questions to send</h2>
        <div className="tone" role="group" aria-label="Message tone">
          {[["formal", "Formal"], ["whatsapp", "WhatsApp"], ["hinglish", "Hinglish"], ["hindi", "हिंदी"]].map(([k, label]) => (
            <button key={k} type="button" className={tone === k ? "on" : ""} onClick={() => setTone(k)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="card-body">
        <ol className="qlist">
          {questions.length === 0 && <li className="empty">Nothing left to ask. Every field this pack needs is confirmed.</li>}
          {shown.map((q, i) => (
            <li key={i}>
              <span className="q">{q.q}</span>
              <span className="why">{q.why} Adds {q.weight} h of exposure if guessed.</span>
            </li>
          ))}
        </ol>
        {questions.length > 5 && (
          <button className="btn sm q-more" type="button" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Show fewer questions" : "Show all " + questions.length + " questions"}
          </button>
        )}
      </div>
      <div className="card-body" style={{ borderTop: "1px solid var(--line)", background: "var(--panel)" }}>
        <p style={{ fontSize: 11.5, letterSpacing: ".09em", textTransform: "uppercase", color: "var(--ink-3)", marginBottom: 8 }}>
          Message preview
        </p>
        <pre className="mono msg-preview">
          {messageFor(questions, tone)}
        </pre>
      </div>
    </div>
  );
}
