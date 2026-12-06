import React, { useState } from "react";

/* Paste the client's answer. Fields move up, each citing the reply. */
export default function ReplyLoop({ versions, current, onApply, onSwitch }) {
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  /* The diff belongs to the version being viewed, not always the latest:
     viewing v1 must not show v2's "now confirmed" list. */
  const shown = versions[current] || null;
  const last = shown;

  function apply() {
    if (!reply.trim()) return;
    setBusy(true);
    setTimeout(() => {
      onApply(reply.trim());
      setReply("");
      setBusy(false);
    }, 300);
  }

  return (
    <section className="card replyloop">
      <div className="card-head">
        <h2>Client reply loop</h2>
        <span className="meta">version {current + 1} of {versions.length}</span>
      </div>
      <div className="card-body">
        <p className="small muted" style={{ marginBottom: 10 }}>
          Paste what the client wrote back. Anything they now settle moves to Confirmed, quoting their words.
        </p>
        <textarea
          className="reply-input"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="e.g. 5 pages is fine. Go live by 20 January. Budget is 80,000."
        />
        <div className="row-actions">
          <button className="primary sm" type="button" onClick={apply} disabled={busy}>
            {busy ? "Reading the reply" : "Update to version " + (versions.length + 1)}
          </button>
          {versions.length > 1 && (
            <div className="versions">
              {versions.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  className={"vchip" + (i === current ? " on" : "")}
                  onClick={() => onSwitch(i)}
                >
                  v{i + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {last && last.diff && (
          <div className="diff-progress" aria-label="How much of the brief is confirmed">
            <div className="diff-bar"><i style={{ width: (shown.result ? Math.round((shown.result.clarity.confirmed / Math.max(1, shown.result.clarity.total)) * 100) : 0) + "%" }} /></div>
            <span className="small muted">{shown.result ? shown.result.clarity.confirmed + " of " + shown.result.clarity.total + " fields confirmed after this reply" : ""}</span>
          </div>
        )}
        {last && last.diff && (
          <div className="diff">
            <div className="diff-now">
              <span className="eyebrow">Now confirmed ({last.diff.resolved.length} new · {shown.result ? shown.result.clarity.confirmed : 0} total)</span>
              {last.diff.resolved.length === 0 && <p className="small muted">Nothing new.</p>}
              {last.diff.resolved.map((d) => (
                <p className="small" key={d.id}>
                  <b>{d.label}</b>
                  {d.value ? " · " + d.value : ""}
                  {d.quote ? <em className="cite">“{d.quote}”</em> : null}
                </p>
              ))}
            </div>
            <div className="diff-still">
              <span className="eyebrow">Still open ({last.diff.still.length})</span>
              {last.diff.still.length === 0 && <p className="small muted">None.</p>}
              {last.diff.still.map((d) => (
                <p className="small" key={d.id}>{d.label}</p>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
